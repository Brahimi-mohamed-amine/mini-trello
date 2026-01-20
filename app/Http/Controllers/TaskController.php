<?php

namespace App\Http\Controllers;

use App\Enums\Status;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TaskController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $userId = auth()->id();

        $tasks = Task::with([
            'project',
            'assignedUsers:id,name,email',
        ])
            ->whereHas('project', function ($query) use ($userId) {
                $query->whereHas('users', fn($q) => $q->where('user_id', $userId))
                    ->orWhere('owner_id', $userId);
            })
            ->where(function ($query) use ($userId) {
                $query->whereHas('assignedUsers', fn($q) => $q->where('users.id', $userId)) //  via pivot
                    ->orDoesntHave('assignedUsers'); //  unassigned tasks
            })
            ->latest()
            ->get();

        return Inertia::render('Tasks/Index', [
            'tasks' => $tasks,
            'authUserId' => $userId,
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
            'project_id'    => ['required', 'exists:projects,id'],
            'title'         => ['required', 'string', 'max:255'],
            'description'   => ['nullable', 'string'],
            'status'        => ['required', 'in:' . implode(',', array_column(Status::cases(), 'value'))],
            'due_date'      => ['nullable', 'date'],
            'assigned_to'   => ['nullable', 'array'],
            'assigned_to.*' => ['string'], // can be id, email, or name
        ]);

        $project = Project::with('users')->findOrFail($validated['project_id']);

        // Build valid users list: owner + members
        $validUsers = $project->users->push($project->owner);

        // If no one assigned → default to project owner
        $assignedInput = $validated['assigned_to'] ?? [$project->owner->id];

        // Map assigned_to values (ids, emails, names) to real user IDs
        $resolvedIds = collect($assignedInput)->map(function ($value) use ($validUsers) {
            if ($user = $validUsers->firstWhere('id', $value)) {
                return $user->id;
            }
            if ($user = $validUsers->firstWhere('email', $value)) {
                return $user->id;
            }
            if ($user = $validUsers->firstWhere('name', $value)) {
                return $user->id;
            }
            return null;
        })->filter()->unique()->toArray();

        if (count($resolvedIds) !== count($assignedInput)) {
            abort(403, 'One or more assignees are invalid.');
        }

        // Create the task without fill()
        $task = new Task();
        $task->title       = $validated['title'];
        $task->description = $validated['description'] ?? null;
        $task->status      = $validated['status'];
        $task->due_date    = $validated['due_date'] ?? null;
        $task->project()->associate($project);
        $task->save();

        // Sync assigned users
        $task->assignedUsers()->sync($resolvedIds);

        return to_route('projects.index')->with('success', 'Task added successfully.');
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
    public function update(Request $request, Task $task)
    {
        $validated = $request->validate([
            'title'       => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'status'      => ['required', 'in:' . implode(',', array_column(Status::cases(), 'value'))],
            'due_date'    => ['nullable', 'date'],
        ]);

        $task->update($validated);

        return to_route('tasks.index')->with('success', 'Task updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Task $task)
    {
        $task->delete();
        return to_route('tasks.index')->with('success', 'Task removed successfully.');
    }
}
