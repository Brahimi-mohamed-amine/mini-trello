<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    protected $fillable = [
        'title',
        'description',
        'status',
        'due_date',
        'categories',
        'owner_id',
    ];

    // Cast JSON to array
    protected $casts = [
        'categories' => 'array',
    ];

    /**
     * create a function that called tasks that
     * chaperone automatically hydrate parent models onto their children
     * @return relationships hasmany many task.
     */
    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    /**
     * @return relationships BelongsTo owner_id.
     */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    /**
     * create a function that called user that
     * @return The roles that belong to the user.
     */

    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'members', 'project_id', 'user_id')->withTimestamps();
    }
}
