<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Task extends Model
{

    protected $fillable = [
        'title',
        'description',
        'status',
        'due_date',
        'project_id',
    ];

    /**
     * create a function that called task that
     * @return relationships subtask belongsto to that task_id.
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
    /**
     * create a function that called assignedUser that
     * @return relationships subtask belongsto to that assigned_to.
     */

    public function assignedUsers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'task_user');
    }
}
