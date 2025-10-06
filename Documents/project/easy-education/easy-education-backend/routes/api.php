<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\TeacherController;
use App\Http\Controllers\Api\InspectorController;
use App\Http\Controllers\Api\DirectorController;
use App\Http\Controllers\Api\DocumentController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public routes
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth routes
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    // Teacher routes
    Route::middleware('role:teacher')->prefix('teacher')->group(function () {
        Route::get('/dashboard', [TeacherController::class, 'dashboard']);
        Route::get('/documents', [TeacherController::class, 'documents']);
        Route::get('/class-levels', [TeacherController::class, 'classLevels']);
        Route::get('/students', [TeacherController::class, 'students']);
        
        // Journal entries
        Route::get('/journal-entries', [TeacherController::class, 'journalEntries']);
        Route::post('/journal-entries', [TeacherController::class, 'storeJournalEntry']);
        Route::put('/journal-entries/{id}', [TeacherController::class, 'updateJournalEntry']);
        Route::delete('/journal-entries/{id}', [TeacherController::class, 'deleteJournalEntry']);
        
        // Attendance
        Route::get('/attendance', [TeacherController::class, 'attendance']);
        Route::post('/attendance', [TeacherController::class, 'storeAttendance']);
        Route::get('/attendance/export', [TeacherController::class, 'exportAttendance']);
        
        // Grades
        Route::get('/grades', [TeacherController::class, 'grades']);
        Route::post('/grades', [TeacherController::class, 'storeGrades']);
        Route::get('/grades/export', [TeacherController::class, 'exportGrades']);
        
        // Training records
        Route::get('/training-records', [TeacherController::class, 'trainingRecords']);
        Route::post('/training-records', [TeacherController::class, 'storeTrainingRecord']);
        
        // Pedagogical sections
        Route::get('/pedagogical-sections', [TeacherController::class, 'pedagogicalSections']);
        Route::post('/pedagogical-sections', [TeacherController::class, 'storePedagogicalSection']);
    });

    // Inspector routes
    Route::middleware('role:inspector')->prefix('inspector')->group(function () {
        Route::get('/dashboard', [InspectorController::class, 'dashboard']);
        Route::get('/communes', [InspectorController::class, 'communes']);
        Route::get('/communes/{id}/teachers', [InspectorController::class, 'communeTeachers']);
        Route::get('/teachers/{id}', [InspectorController::class, 'teacherProfile']);
        Route::get('/teachers/{id}/documents', [InspectorController::class, 'teacherDocuments']);
        Route::get('/search/teachers', [InspectorController::class, 'searchTeachers']);
    });

    // Director routes
    Route::middleware('role:director')->prefix('director')->group(function () {
        Route::get('/dashboard', [DirectorController::class, 'dashboard']);
        Route::get('/teachers', [DirectorController::class, 'teachers']);
        Route::get('/teachers/{id}', [DirectorController::class, 'teacherProfile']);
        Route::get('/teachers/{id}/documents', [DirectorController::class, 'teacherDocuments']);
        Route::get('/search/teachers', [DirectorController::class, 'searchTeachers']);
        Route::get('/statistics', [DirectorController::class, 'statistics']);
    });

    // Document routes (shared)
    Route::prefix('documents')->group(function () {
        Route::post('/upload', [DocumentController::class, 'upload']);
        Route::get('/{id}', [DocumentController::class, 'show']);
        Route::get('/{id}/download', [DocumentController::class, 'download']);
        Route::delete('/{id}', [DocumentController::class, 'delete']);
    });
});

// Fallback route for API
Route::fallback(function () {
    return response()->json([
        'message' => 'Endpoint non trouvé'
    ], 404);
});
