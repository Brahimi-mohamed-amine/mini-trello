<?php

use App\Http\Controllers\ProjectController;
use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::resources([
        'projects' => ProjectController::class,
        'tasks' => TaskController::class,
    ]);
    Route::post('projects/{project}/add-member', [ProjectController::class, 'addMember'])
        ->name('projects.add-member');
});
require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
