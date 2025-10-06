<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TeacherProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'establishment_id',
        'grade',
        'category',
        'qualification',
        'specialization',
        'hire_date',
    ];

    protected $casts = [
        'hire_date' => 'date',
    ];

    /**
     * Relations
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function establishment()
    {
        return $this->belongsTo(Establishment::class);
    }

    public function classLevels()
    {
        return $this->hasMany(ClassLevel::class, 'teacher_id');
    }

    public function documents()
    {
        return $this->hasMany(Document::class, 'teacher_id');
    }

    public function journalEntries()
    {
        return $this->hasMany(JournalEntry::class, 'teacher_id');
    }

    public function attendances()
    {
        return $this->hasMany(Attendance::class, 'teacher_id');
    }

    public function grades()
    {
        return $this->hasMany(Grade::class, 'teacher_id');
    }

    public function trainingRecords()
    {
        return $this->hasMany(TrainingRecord::class, 'teacher_id');
    }

    public function pedagogicalSections()
    {
        return $this->hasMany(PedagogicalSection::class, 'teacher_id');
    }
}
