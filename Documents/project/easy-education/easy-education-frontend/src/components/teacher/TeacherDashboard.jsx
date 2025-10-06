import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  BookOpen,
  FileText,
  Users,
  ClipboardList,
  GraduationCap,
  Calendar,
  Upload,
  BarChart3,
  Award,
  Clock
} from 'lucide-react';
import axios from 'axios';

export const TeacherDashboard = () => {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({
    totalDocuments: 0,
    totalStudents: 0,
    classLevels: 0,
    recentActivities: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/teacher/dashboard');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      title: 'الكاهية اليومية',
      description: 'إدارة الكاهية اليومية والأنشطة',
      icon: BookOpen,
      color: 'bg-blue-500',
      path: '/teacher/journal'
    },
    {
      title: 'الكاهية البيداغوجية',
      description: 'إدارة الوثائق البيداغوجية',
      icon: FileText,
      color: 'bg-green-500',
      path: '/teacher/pedagogical'
    },
    {
      title: 'الحضور والغياب',
      description: 'تسجيل حضور وغياب التلاميذ',
      icon: Users,
      color: 'bg-orange-500',
      path: '/teacher/attendance'
    },
    {
      title: 'كاهية النقط',
      description: 'إدارة نقط التلاميذ والتقييم',
      icon: ClipboardList,
      color: 'bg-purple-500',
      path: '/teacher/grades'
    },
    {
      title: 'كاهية التكوين',
      description: 'سجل التكوينات والشواهد',
      icon: GraduationCap,
      color: 'bg-indigo-500',
      path: '/teacher/training'
    },
    {
      title: 'رفع الوثائق',
      description: 'رفع وإدارة الوثائق',
      icon: Upload,
      color: 'bg-teal-500',
      path: '/teacher/documents'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">
              مرحباً، {user?.first_name} {user?.last_name}
            </h1>
            <p className="text-blue-100 mb-1">
              {profile?.grade} - {profile?.category}
            </p>
            <p className="text-blue-100">
              {profile?.establishment?.name}
            </p>
          </div>
          <div className="text-right">
            <Badge variant="secondary" className="bg-white/20 text-white">
              {profile?.qualification}
            </Badge>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="flex items-center p-6">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">الوثائق</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalDocuments}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-6">
            <div className="p-2 bg-green-100 rounded-lg">
              <Users className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">التلاميذ</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalStudents}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-6">
            <div className="p-2 bg-orange-100 rounded-lg">
              <GraduationCap className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">المستويات</p>
              <p className="text-2xl font-bold text-gray-900">{stats.classLevels}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-6">
            <div className="p-2 bg-purple-100 rounded-lg">
              <BarChart3 className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">الأنشطة</p>
              <p className="text-2xl font-bold text-gray-900">{stats.recentActivities?.length || 0}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            الإجراءات السريعة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => {
              const IconComponent = action.icon;
              return (
                <Button
                  key={index}
                  variant="outline"
                  className="h-auto p-4 flex flex-col items-start space-y-2 hover:shadow-md transition-shadow"
                  onClick={() => {
                    // Navigate to action.path
                    console.log('Navigate to:', action.path);
                  }}
                >
                  <div className={`p-2 rounded-lg ${action.color}`}>
                    <IconComponent className="h-5 w-5 text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">{action.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{action.description}</p>
                  </div>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activities */}
      {stats.recentActivities && stats.recentActivities.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              الأنشطة الأخيرة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-blue-100 rounded-full">
                    <Award className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                    <p className="text-xs text-gray-500">{activity.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
