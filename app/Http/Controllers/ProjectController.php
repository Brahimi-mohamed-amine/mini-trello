<?php

namespace App\Http\Controllers;

use App\Enums\Category;
use App\Enums\Status;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProjectController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $projects = Project::with([
            'users:id,name,email',
            'owner:id,name,email',
            'tasks.assignedUsers:id,name,email'
        ])
            ->whereHas('users', function ($query) {
                $query->where('user_id', auth()->id());
            })
            ->orWhere('owner_id', auth()->id())
            ->latest()
            ->get()
            ->map(function ($project) {
                // expose assigned_to as a single ID (or null) for the frontend
                $project->tasks->transform(function ($task) {
                    $task->assigned_to = $task->assignedUsers->pluck('id')->first() ?: null;
                    return $task;
                });
                return $project;
            });

        // send the list of selectable users to the frontend
        $allUsers = User::select('id', 'name', 'email')->get();

        return Inertia::render('Projects/Index', [
            'projects'   => $projects,
            'authUserId' => auth()->id(),
            'allUsers'   => $allUsers,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'status' => ['required', 'in:' . implode(',', array_column(Status::cases(), 'value'))],
            'due_date' => ['nullable', 'date'],
            'categories'  => ['required', 'array'],
            'categories.*' => ['in:' . implode(',', array_column(Category::cases(), 'value'))],
            'members' => ['nullable', 'string'],
        ]);

        $project = new Project;
        $project->title = $validated['title'];
        $project->description = $validated['description'] ?? null;
        $project->status = $validated['status'];
        $project->due_date = $validated['due_date'] ?? null;
        $project->owner_id = auth()->id();
        $project->categories = $validated['categories'];
        $project->save();

        // link creator as a member
        $project->users()->attach(auth()->id());

        // attach other members if any
        if (!empty($validated['members'])) {
            $members = array_map('trim', explode(',', $validated['members']));

            $users = User::query()
                ->whereIn('email', $members)
                ->orWhereIn('name', $members)
                ->get();

            foreach ($users as $user) {
                // avoid attaching creator twice
                if ($user->id !== auth()->id()) {
                    $project->users()->attach($user->id);
                }
            }
        }


        return to_route('projects.index')->with('success', 'Project created.');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Project $project)
    {
        if ($project->owner_id !== auth()->id()) {
            abort(403);
        }

        $validated = $request->validate([
            'title'       => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'status'      => ['required', 'in:' . implode(',', array_column(Status::cases(), 'value'))],
            'due_date'    => ['nullable', 'date'],
            'categories'  => ['required', 'array'],
            'categories.*' => ['in:' . implode(',', array_column(Category::cases(), 'value'))],

            'members'     => ['nullable', 'array'],
            'members.*'   => ['exists:users,id'],

            'tasks'                  => ['nullable', 'array'],
            'tasks.*.id'             => ['nullable', 'integer', 'exists:tasks,id'],
            'tasks.*.title'          => ['required', 'string', 'max:255'],
            'tasks.*.description'    => ['nullable', 'string'],
            'tasks.*.status'         => ['required', 'in:' . implode(',', array_column(Status::cases(), 'value'))],
            'tasks.*.due_date'       => ['nullable', 'date'],
            'tasks.*.assigned_to' => ['nullable', 'string'],

            'deleted_task_ids'       => ['nullable', 'array'],
            'deleted_task_ids.*'     => ['integer', 'exists:tasks,id'],
        ]);

        // 1. Update project
        $project->update([
            'title'       => $validated['title'],
            'description' => $validated['description'] ?? null,
            'status'      => $validated['status'],
            'due_date'    => $validated['due_date'] ?? null,
            'categories'  => $validated['categories'],
        ]);

        // 2. Sync members (always include owner)
        $memberIds = $validated['members'] ?? [];
        $memberIds[] = $project->owner_id;
        $project->users()->sync(array_unique($memberIds));

        // 3. Delete removed tasks
        if (!empty($validated['deleted_task_ids'])) {
            Task::whereIn('id', $validated['deleted_task_ids'])->delete();
        }

        // 4. Upsert tasks
        if (!empty($validated['tasks'])) {
            foreach ($validated['tasks'] as $taskData) {
                if (!empty($taskData['id'])) {
                    // Update
                    $task = Task::findOrFail($taskData['id']);
                    $task->update([
                        'title'       => $taskData['title'],
                        'description' => $taskData['description'] ?? null,
                        'status'      => $taskData['status'],
                        'due_date'    => $taskData['due_date'] ?? null,
                    ]);
                } else {
                    // Create
                    $task = new Task([
                        'title'       => $taskData['title'],
                        'description' => $taskData['description'] ?? null,
                        'status'      => $taskData['status'],
                        'due_date'    => $taskData['due_date'] ?? null,
                    ]);
                    $task->project()->associate($project);
                    $task->save();
                }

                // Sync assignee
                if (!empty($taskData['assigned_to'])) {
                    // Parse CSV string (email or name)
                    $members = array_map('trim', explode(',', $taskData['assigned_to']));

                    $users = User::query()
                        ->whereIn('email', $members)
                        ->orWhereIn('name', $members)
                        ->pluck('id');

                    if ($users->isNotEmpty()) {
                        $task->assignedUsers()->sync($users);
                    }
                } else {
                    $task->assignedUsers()->sync([]); // no assignee
                }
            }
        }

        return to_route('projects.index')->with('success', 'Project updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Project $project)
    {
        if ($project->owner_id !== auth()->id()) {
            abort(403);
        }

        // Detach related many-to-many relations
        $project->users()->detach();
        $project->tasks()->delete();
        $project->delete();

        return to_route('projects.index')->with('success', 'Project deleted.');
    }

    public function addMember(Request $request, Project $project)
    {
        // Only owner can add members
        $userId = auth()->id();

        if (!$project->users->contains($userId) && $project->owner_id !== $userId) {
            abort(403); // Not member nor owner
        }

        $validated = $request->validate([
            'user_ids' => ['required', 'string'], // comma-separated emails or names
        ]);

        $members = array_map('trim', explode(',', $validated['user_ids']));

        $users = User::query()
            ->whereIn('email', $members)
            ->orWhereIn('name', $members)
            ->get();

        foreach ($users as $user) {
            // avoid attaching duplicates
            if (!$project->users->contains($user->id)) {
                $project->users()->attach($user->id);
            }
        }

        return to_route('projects.index')->with('success', 'Members added successfully.');
    }
}
