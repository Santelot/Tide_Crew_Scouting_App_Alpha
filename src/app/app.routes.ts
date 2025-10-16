import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { StudentDashboard } from './pages/student/student-dashboard/student-dashboard';
import { StudentChatbot } from './pages/student-chatbot/student-chatbot';

export const routes: Routes = [{
        path: 'login', 
        component: Login
    }, 
    {
        path: 'dashboard/student', 
        component: StudentDashboard
    },
      {
    path: 'student-chatbot',
    loadComponent: () =>
      import('./pages/student-chatbot/student-chatbot').then(m => m.StudentChatbot),
  },
  { path: '', redirectTo: 'student-chatbot', pathMatch: 'full' },
    { path: '', component: Login }
];
