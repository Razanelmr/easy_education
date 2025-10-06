# Easy Education - Snippets de Code

## 1. Login React (Frontend)

```jsx
// components/LoginForm.jsx
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';

export const LoginForm = () => {
  const [credentials, setCredentials] = useState({
    numero_emploi: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(credentials);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-center">Easy Education</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          <div>
            <Input
              type="text"
              placeholder="رقم التوظيف"
              value={credentials.numero_emploi}
              onChange={(e) => setCredentials({
                ...credentials,
                numero_emploi: e.target.value
              })}
              required
            />
          </div>
          
          <div>
            <Input
              type="password"
              placeholder="كلمة المرور"
              value={credentials.password}
              onChange={(e) => setCredentials({
                ...credentials,
                password: e.target.value
              })}
              required
            />
          </div>
          
          <Button
            type="submit"
            className="w-full"
            disabled={loading}
          >
            {loading ? 'جاري الاتصال...' : 'تسجيل الدخول'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
```

## 2. Upload Document Laravel (Backend)

```php
<?php
// DocumentController.php - Upload method

public function upload(Request $request)
{
    $request->validate([
        'file' => 'required|file|max:10240', // 10MB max
        'title' => 'required|string|max:200',
        'type' => 'required|in:cahier_journal,cahier_pedagogique,cahier_notes,carnet_formation,other',
        'description' => 'nullable|string',
        'academic_year' => 'nullable|string|max:20'
    ]);

    $user = $request->user();
    $teacherProfile = $user->teacherProfile;

    if (!$teacherProfile) {
        return response()->json(['message' => 'Profil enseignant non trouvé'], 403);
    }

    try {
        $file = $request->file('file');
        $fileName = time() . '_' . $file->getClientOriginalName();
        $filePath = $file->storeAs('documents/' . $teacherProfile->id, $fileName, 'public');

        $document = Document::create([
            'teacher_id' => $teacherProfile->id,
            'title' => $request->title,
            'type' => $request->type,
            'file_path' => $filePath,
            'file_name' => $file->getClientOriginalName(),
            'file_size' => $file->getSize(),
            'mime_type' => $file->getMimeType(),
            'description' => $request->description,
            'academic_year' => $request->academic_year ?? date('Y') . '-' . (date('Y') + 1),
        ]);

        return response()->json([
            'message' => 'Document uploadé avec succès',
            'document' => $document
        ], 201);

    } catch (\Exception $e) {
        return response()->json([
            'message' => 'Erreur lors de l\'upload du document',
            'error' => $e->getMessage()
        ], 500);
    }
}
```

## 3. Créer Attendance (Présence)

```php
<?php
// TeacherController.php - Store Attendance

public function storeAttendance(Request $request)
{
    $request->validate([
        'date' => 'required|date',
        'class_level_id' => 'required|exists:class_levels,id',
        'attendances' => 'required|array',
        'attendances.*.student_id' => 'required|exists:students,id',
        'attendances.*.status' => 'required|in:present,absent,sick,no_uniform',
        'attendances.*.remarks' => 'nullable|string'
    ]);

    $teacherProfile = $request->user()->teacherProfile;
    
    try {
        DB::beginTransaction();

        // Delete existing attendance for this date and class
        Attendance::where('teacher_id', $teacherProfile->id)
                  ->where('date', $request->date)
                  ->whereHas('student', function($query) use ($request) {
                      $query->where('class_level_id', $request->class_level_id);
                  })
                  ->delete();

        // Create new attendance records
        foreach ($request->attendances as $attendanceData) {
            Attendance::create([
                'student_id' => $attendanceData['student_id'],
                'teacher_id' => $teacherProfile->id,
                'date' => $request->date,
                'status' => $attendanceData['status'],
                'remarks' => $attendanceData['remarks'] ?? null
            ]);
        }

        DB::commit();

        return response()->json([
            'message' => 'Présences enregistrées avec succès'
        ]);

    } catch (\Exception $e) {
        DB::rollback();
        return response()->json([
            'message' => 'Erreur lors de l\'enregistrement des présences',
            'error' => $e->getMessage()
        ], 500);
    }
}
```

## 4. Calcul Moyenne des Notes

```php
<?php
// Grade Model - Calculate Average

public static function calculateAverage($homeworkGrade, $testGrade, $examGrade)
{
    $total = 0;
    $count = 0;
    
    // Pondération: Devoir 30%, Contrôle 30%, Examen 40%
    if ($homeworkGrade !== null) {
        $total += $homeworkGrade * 0.3;
        $count += 0.3;
    }
    
    if ($testGrade !== null) {
        $total += $testGrade * 0.3;
        $count += 0.3;
    }
    
    if ($examGrade !== null) {
        $total += $examGrade * 0.4;
        $count += 0.4;
    }
    
    return $count > 0 ? round($total / $count * (1 / $count), 2) : null;
}

// TeacherController.php - Store Grades with auto-calculation
public function storeGrades(Request $request)
{
    $request->validate([
        'grades' => 'required|array',
        'grades.*.student_id' => 'required|exists:students,id',
        'grades.*.subject' => 'required|string|max:100',
        'grades.*.trimester' => 'required|in:trim1,trim2,trim3',
        'grades.*.homework_grade' => 'nullable|numeric|min:0|max:20',
        'grades.*.test_grade' => 'nullable|numeric|min:0|max:20',
        'grades.*.exam_grade' => 'nullable|numeric|min:0|max:20',
        'academic_year' => 'required|string'
    ]);

    $teacherProfile = $request->user()->teacherProfile;
    
    try {
        DB::beginTransaction();

        foreach ($request->grades as $gradeData) {
            $average = Grade::calculateAverage(
                $gradeData['homework_grade'],
                $gradeData['test_grade'],
                $gradeData['exam_grade']
            );

            Grade::updateOrCreate([
                'student_id' => $gradeData['student_id'],
                'teacher_id' => $teacherProfile->id,
                'subject' => $gradeData['subject'],
                'trimester' => $gradeData['trimester'],
                'academic_year' => $request->academic_year
            ], [
                'homework_grade' => $gradeData['homework_grade'],
                'test_grade' => $gradeData['test_grade'],
                'exam_grade' => $gradeData['exam_grade'],
                'average' => $average
            ]);
        }

        DB::commit();

        return response()->json([
            'message' => 'Notes enregistrées avec succès'
        ]);

    } catch (\Exception $e) {
        DB::rollback();
        return response()->json([
            'message' => 'Erreur lors de l\'enregistrement des notes',
            'error' => $e->getMessage()
        ], 500);
    }
}
```

## 5. Export CSV/PDF

```php
<?php
// TeacherController.php - Export methods

public function exportGrades(Request $request)
{
    $request->validate([
        'format' => 'required|in:csv,pdf',
        'trimester' => 'required|in:trim1,trim2,trim3',
        'class_level_id' => 'required|exists:class_levels,id',
        'academic_year' => 'required|string'
    ]);

    $teacherProfile = $request->user()->teacherProfile;
    
    $grades = Grade::with(['student'])
        ->where('teacher_id', $teacherProfile->id)
        ->where('trimester', $request->trimester)
        ->where('academic_year', $request->academic_year)
        ->whereHas('student', function($query) use ($request) {
            $query->where('class_level_id', $request->class_level_id);
        })
        ->get();

    if ($request->format === 'csv') {
        return $this->exportGradesCSV($grades, $request->trimester);
    } else {
        return $this->exportGradesPDF($grades, $request->trimester);
    }
}

private function exportGradesCSV($grades, $trimester)
{
    $filename = "notes_{$trimester}_" . date('Y-m-d') . ".csv";
    
    $headers = [
        'Content-Type' => 'text/csv',
        'Content-Disposition' => "attachment; filename=\"$filename\"",
    ];

    $callback = function() use ($grades) {
        $file = fopen('php://output', 'w');
        
        // Headers
        fputcsv($file, [
            'Nom Complet',
            'Matière',
            'Note Devoir',
            'Note Contrôle',
            'Note Examen',
            'Moyenne'
        ]);

        // Data
        foreach ($grades as $grade) {
            fputcsv($file, [
                $grade->student->first_name . ' ' . $grade->student->last_name,
                $grade->subject,
                $grade->homework_grade,
                $grade->test_grade,
                $grade->exam_grade,
                $grade->average
            ]);
        }

        fclose($file);
    };

    return response()->stream($callback, 200, $headers);
}

private function exportGradesPDF($grades, $trimester)
{
    $pdf = new \TCPDF();
    $pdf->AddPage();
    $pdf->SetFont('helvetica', 'B', 16);
    $pdf->Cell(0, 10, "Notes - $trimester", 0, 1, 'C');
    
    $pdf->SetFont('helvetica', '', 10);
    $pdf->Ln(10);
    
    // Table headers
    $pdf->Cell(50, 8, 'Nom Complet', 1, 0, 'C');
    $pdf->Cell(30, 8, 'Matière', 1, 0, 'C');
    $pdf->Cell(25, 8, 'Devoir', 1, 0, 'C');
    $pdf->Cell(25, 8, 'Contrôle', 1, 0, 'C');
    $pdf->Cell(25, 8, 'Examen', 1, 0, 'C');
    $pdf->Cell(25, 8, 'Moyenne', 1, 1, 'C');
    
    // Table data
    foreach ($grades as $grade) {
        $pdf->Cell(50, 8, $grade->student->first_name . ' ' . $grade->student->last_name, 1, 0);
        $pdf->Cell(30, 8, $grade->subject, 1, 0);
        $pdf->Cell(25, 8, $grade->homework_grade ?? '-', 1, 0, 'C');
        $pdf->Cell(25, 8, $grade->test_grade ?? '-', 1, 0, 'C');
        $pdf->Cell(25, 8, $grade->exam_grade ?? '-', 1, 0, 'C');
        $pdf->Cell(25, 8, $grade->average ?? '-', 1, 1, 'C');
    }
    
    return response($pdf->Output('', 'S'), 200, [
        'Content-Type' => 'application/pdf',
        'Content-Disposition' => 'attachment; filename="notes_' . $trimester . '_' . date('Y-m-d') . '.pdf"'
    ]);
}
```

## 6. React Context pour l'Authentification

```jsx
// contexts/AuthContext.jsx
import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        profile: action.payload.profile,
        token: action.payload.token,
        role: action.payload.role,
        isAuthenticated: true,
        loading: false
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        profile: null,
        token: null,
        role: null,
        isAuthenticated: false,
        loading: false
      };
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, {
    user: null,
    profile: null,
    token: localStorage.getItem('token'),
    role: null,
    isAuthenticated: false,
    loading: true
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Verify token and get user profile
      fetchProfile();
    } else {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get('/api/profile');
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: response.data.user,
          profile: response.data.profile,
          token: localStorage.getItem('token'),
          role: response.data.user.role
        }
      });
    } catch (error) {
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const login = async (credentials) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await axios.post('/api/login', credentials);
      const { user, profile, token, role } = response.data;
      
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { user, profile, token, role }
      });
      
      return response.data;
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false });
      throw error;
    }
  };

  const logout = async () => {
    try {
      await axios.post('/api/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      dispatch({ type: 'LOGOUT' });
    }
  };

  return (
    <AuthContext.Provider value={{
      ...state,
      login,
      logout,
      fetchProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
```

## 7. Composant React pour Cahier Journal

```jsx
// components/teacher/JournalEntry.jsx
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Plus, Save, Edit, Trash2 } from 'lucide-react';
import axios from 'axios';

export const JournalEntry = () => {
  const [entries, setEntries] = useState([]);
  const [classLevels, setClassLevels] = useState([]);
  const [editingEntry, setEditingEntry] = useState(null);
  const [formData, setFormData] = useState({
    class_level_id: '',
    date: '',
    start_time: '',
    duration: '',
    subject: '',
    pedagogical_objective: '',
    content: '',
    remarks: ''
  });

  useEffect(() => {
    fetchEntries();
    fetchClassLevels();
  }, []);

  const fetchEntries = async () => {
    try {
      const response = await axios.get('/api/teacher/journal-entries');
      setEntries(response.data);
    } catch (error) {
      console.error('Error fetching entries:', error);
    }
  };

  const fetchClassLevels = async () => {
    try {
      const response = await axios.get('/api/teacher/class-levels');
      setClassLevels(response.data);
    } catch (error) {
      console.error('Error fetching class levels:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEntry) {
        await axios.put(`/api/teacher/journal-entries/${editingEntry.id}`, formData);
      } else {
        await axios.post('/api/teacher/journal-entries', formData);
      }
      
      fetchEntries();
      resetForm();
    } catch (error) {
      console.error('Error saving entry:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      class_level_id: '',
      date: '',
      start_time: '',
      duration: '',
      subject: '',
      pedagogical_objective: '',
      content: '',
      remarks: ''
    });
    setEditingEntry(null);
  };

  const handleEdit = (entry) => {
    setEditingEntry(entry);
    setFormData({
      class_level_id: entry.class_level_id,
      date: entry.date,
      start_time: entry.start_time,
      duration: entry.duration,
      subject: entry.subject,
      pedagogical_objective: entry.pedagogical_objective,
      content: entry.content,
      remarks: entry.remarks
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette entrée ?')) {
      try {
        await axios.delete(`/api/teacher/journal-entries/${id}`);
        fetchEntries();
      } catch (error) {
        console.error('Error deleting entry:', error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            {editingEntry ? 'Modifier l\'entrée' : 'Nouvelle entrée du journal'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              value={formData.class_level_id}
              onValueChange={(value) => setFormData({...formData, class_level_id: value})}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner le niveau" />
              </SelectTrigger>
              <SelectContent>
                {classLevels.map((level) => (
                  <SelectItem key={level.id} value={level.id.toString()}>
                    {level.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
              required
            />

            <Input
              type="time"
              placeholder="Heure de début"
              value={formData.start_time}
              onChange={(e) => setFormData({...formData, start_time: e.target.value})}
              required
            />

            <Input
              type="number"
              placeholder="Durée (minutes)"
              value={formData.duration}
              onChange={(e) => setFormData({...formData, duration: e.target.value})}
              required
            />

            <Input
              type="text"
              placeholder="Matière"
              value={formData.subject}
              onChange={(e) => setFormData({...formData, subject: e.target.value})}
              required
            />

            <div className="md:col-span-2">
              <Textarea
                placeholder="Objectif pédagogique"
                value={formData.pedagogical_objective}
                onChange={(e) => setFormData({...formData, pedagogical_objective: e.target.value})}
                required
              />
            </div>

            <div className="md:col-span-2">
              <Textarea
                placeholder="Contenu de la leçon"
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
              />
            </div>

            <div className="md:col-span-2">
              <Textarea
                placeholder="Remarques"
                value={formData.remarks}
                onChange={(e) => setFormData({...formData, remarks: e.target.value})}
              />
            </div>

            <div className="md:col-span-2 flex gap-2">
              <Button type="submit" className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                {editingEntry ? 'Mettre à jour' : 'Enregistrer'}
              </Button>
              {editingEntry && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Annuler
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {entries.map((entry) => (
          <Card key={entry.id}>
            <CardContent className="pt-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold">{entry.subject}</h3>
                  <p className="text-sm text-gray-600">
                    {entry.class_level?.name} - {entry.date} à {entry.start_time} ({entry.duration} min)
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(entry)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(entry.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="space-y-2">
                <div>
                  <strong>Objectif pédagogique:</strong>
                  <p className="text-sm">{entry.pedagogical_objective}</p>
                </div>
                {entry.content && (
                  <div>
                    <strong>Contenu:</strong>
                    <p className="text-sm">{entry.content}</p>
                  </div>
                )}
                {entry.remarks && (
                  <div>
                    <strong>Remarques:</strong>
                    <p className="text-sm">{entry.remarks}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
```
