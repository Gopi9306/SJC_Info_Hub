import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import Login from '../pages/auth/Login';
import Dashboard from '../pages/dashboard/Dashboard';

import UsersPage from '../pages/admin/UsersPage';
import CreateUserPage from '../pages/admin/CreateUserPage';

import SectionsPage from '../pages/admin/SectionsPage';
import CommonCategories from '../pages/common/CommonCategories';
import CreateCategoryPage from '../pages/common/CreateCategoryPage';
import CategoryContent from '../pages/common/CategoryContent';
import CreatePostPage from '../pages/common/CreatePostPage';
import MyPostsPage from '../pages/common/MyPostsPage';
import ReportsPage from '../pages/common/ReportsPage';
import DepartmentCategories from '../pages/department/DepartmentCategories';
import CreateDepartmentCategoryPage from '../pages/department/CreateDepartmentCategoryPage';
import ClassroomCategories from '../pages/classroom/ClassroomCategories';
import CreateClassroomCategoryPage from '../pages/classroom/CreateClassroomCategoryPage';
import NotificationsPage from '../pages/student/NotificationsPage';
import CalendarPage from '../pages/student/CalendarPage';
import DownloadsPage from '../pages/student/DownloadsPage';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      
      <Route element={<MainLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Admin Routes */}
        <Route path="/admin/users" element={<UsersPage />} />
        <Route path="/admin/users/create" element={<CreateUserPage />} />
        <Route path="/admin/users/edit/:id" element={<CreateUserPage />} />
        <Route path="/admin/sections" element={<SectionsPage />} />

        {/* Global Staff Shared Routes */}
        <Route path="/reports" element={<ReportsPage />} />

        {/* Common Info Routes */}
        <Route path="/common/categories" element={<CommonCategories />} />
        <Route path="/common/categories/new" element={<CreateCategoryPage />} />
        <Route path="/common/categories/edit/:categoryId" element={<CreateCategoryPage />} />
        <Route path="/common/categories/:categoryId" element={<CategoryContent />} />
        <Route path="/common/categories/:categoryId/create" element={<CreatePostPage />} />
        <Route path="/common/categories/:categoryId/edit/:postId" element={<CreatePostPage />} />
        <Route path="/common/posts" element={<MyPostsPage />} />
        
        {/* Department Info Routes */}
        <Route path="/department/categories" element={<DepartmentCategories />} />
        <Route path="/department/categories/new" element={<CreateDepartmentCategoryPage />} />
        <Route path="/department/categories/edit/:categoryId" element={<CreateDepartmentCategoryPage />} />
        <Route path="/department/categories/:categoryId" element={<CategoryContent />} />
        <Route path="/department/categories/:categoryId/create" element={<CreatePostPage />} />
        <Route path="/department/categories/:categoryId/edit/:postId" element={<CreatePostPage />} />
        <Route path="/department/posts" element={<MyPostsPage />} />
        
        {/* Classroom Info Routes */}
        <Route path="/classroom/categories" element={<ClassroomCategories />} />
        <Route path="/classroom/categories/new" element={<CreateClassroomCategoryPage />} />
        <Route path="/classroom/categories/edit/:categoryId" element={<CreateClassroomCategoryPage />} />
        <Route path="/classroom/categories/:categoryId" element={<CategoryContent />} />
        <Route path="/classroom/categories/:categoryId/create" element={<CreatePostPage />} />
        <Route path="/classroom/categories/:categoryId/edit/:postId" element={<CreatePostPage />} />
        <Route path="/classroom/posts" element={<MyPostsPage />} />

        {/* Student Routes */}
        <Route path="/student/notifications" element={<NotificationsPage />} />
        <Route path="/student/calendar" element={<CalendarPage />} />
        <Route path="/student/downloads" element={<DownloadsPage />} />

        {/* Fallback */}
        <Route path="*" element={<div className="p-6"><h1>404 Not Found</h1></div>} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
