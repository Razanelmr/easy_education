<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Login user with numero_emploi and password
     */
    public function login(Request $request)
    {
        $request->validate([
            'numero_emploi' => 'required|string',
            'password' => 'required|string',
        ]);

        $user = User::where('numero_emploi', $request->numero_emploi)
                   ->where('is_active', true)
                   ->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'numero_emploi' => ['Les informations d\'identification fournies sont incorrectes.'],
            ]);
        }

        // Load profile based on role
        $profile = null;
        switch ($user->role) {
            case 'teacher':
                $profile = $user->teacherProfile()->with('establishment.commune')->first();
                break;
            case 'inspector':
                $profile = $user->inspectorProfile()->with('communes')->first();
                break;
            case 'director':
                $profile = $user->directorProfile()->with('establishment.commune')->first();
                break;
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'user' => $user,
            'profile' => $profile,
            'token' => $token,
            'role' => $user->role,
        ]);
    }

    /**
     * Logout user
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Déconnecté avec succès']);
    }

    /**
     * Get authenticated user profile
     */
    public function profile(Request $request)
    {
        $user = $request->user();
        
        $profile = null;
        switch ($user->role) {
            case 'teacher':
                $profile = $user->teacherProfile()->with([
                    'establishment.commune',
                    'classLevels.students'
                ])->first();
                break;
            case 'inspector':
                $profile = $user->inspectorProfile()->with('communes')->first();
                break;
            case 'director':
                $profile = $user->directorProfile()->with([
                    'establishment.commune',
                    'establishment.teacherProfiles.user'
                ])->first();
                break;
        }

        return response()->json([
            'user' => $user,
            'profile' => $profile,
        ]);
    }

    /**
     * Update user profile
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();
        
        $request->validate([
            'first_name' => 'sometimes|string|max:100',
            'last_name' => 'sometimes|string|max:100',
            'email' => 'sometimes|email|unique:users,email,' . $user->id,
            'phone' => 'sometimes|string|max:20',
        ]);

        $user->update($request->only(['first_name', 'last_name', 'email', 'phone']));

        return response()->json([
            'message' => 'Profil mis à jour avec succès',
            'user' => $user,
        ]);
    }

    /**
     * Change password
     */
    public function changePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:8|confirmed',
        ]);

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['Le mot de passe actuel est incorrect.'],
            ]);
        }

        $user->update([
            'password' => Hash::make($request->new_password),
        ]);

        return response()->json(['message' => 'Mot de passe modifié avec succès']);
    }
}
