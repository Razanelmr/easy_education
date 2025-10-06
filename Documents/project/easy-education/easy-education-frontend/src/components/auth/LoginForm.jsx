import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Loader2, User, Lock, GraduationCap } from 'lucide-react';

export const LoginForm = () => {
  const [credentials, setCredentials] = useState({
    numero_emploi: '',
    password: ''
  });
  const [error, setError] = useState('');
  const { login, loading } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await login(credentials);
    } catch (err) {
      setError(
        err.response?.data?.message || 
        err.response?.data?.errors?.numero_emploi?.[0] ||
        'خطأ في الاتصال'
      );
    }
  };

  const handleChange = (field, value) => {
    setCredentials(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md shadow-2xl border-0">
        <CardHeader className="text-center pb-8">
          <div className="mx-auto mb-4 w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
            <GraduationCap className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-800">
            Easy Education
          </CardTitle>
          <p className="text-gray-600 mt-2">نظام إدارة التعليم</p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive" className="animate-in slide-in-from-top-2">
              <AlertDescription className="text-center">{error}</AlertDescription>
            </Alert>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                رقم التوظيف
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="أدخل رقم التوظيف"
                  value={credentials.numero_emploi}
                  onChange={(e) => handleChange('numero_emploi', e.target.value)}
                  className="pl-10 h-12 text-right"
                  required
                  disabled={loading}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                كلمة المرور
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="password"
                  placeholder="أدخل كلمة المرور"
                  value={credentials.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  className="pl-10 h-12 text-right"
                  required
                  disabled={loading}
                />
              </div>
            </div>
            
            <Button
              type="submit"
              className="w-full h-12 text-lg font-medium bg-blue-600 hover:bg-blue-700 transition-colors"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  جاري الاتصال...
                </>
              ) : (
                'تسجيل الدخول'
              )}
            </Button>
          </form>
          
          <div className="text-center text-sm text-gray-500 pt-4 border-t">
            <p>مرحباً بك في نظام Easy Education</p>
            <p className="mt-1">للمعلمين والمفتشين والمديرين</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
