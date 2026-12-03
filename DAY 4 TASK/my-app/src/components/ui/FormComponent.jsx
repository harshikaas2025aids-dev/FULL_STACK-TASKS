import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

// Build Zod validation schema in this file
export const studentRegistrationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Name must be at least 3 characters'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address'),
  age: z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) {
        return undefined;
      }
      if (typeof val === 'number' && Number.isNaN(val)) {
        return undefined;
      }
      const parsed = Number(val);
      return Number.isNaN(parsed) ? val : parsed;
    },
    z
      .number({
        required_error: 'Age is required and must be a number',
        invalid_type_error: 'Age must be a valid number',
      })
      .int('Age must be a whole number')
      .min(1, 'Age must be at least 1')
      .max(120, 'Age must be 120 or less')
  ),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters'),
});

export default function FormComponent() {
  const [submittedStudent, setSubmittedStudent] = useState(null);

  // Combine Zod and React Hook Form using zodResolver
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(studentRegistrationSchema),
    defaultValues: {
      name: '',
      email: '',
      age: '',
      password: '',
    },
  });

  const onSubmit = (data) => {
    setSubmittedStudent({
      name: data.name,
      email: data.email,
      age: data.age,
    });
    reset();
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md shadow-md">
        <CardHeader>
          <CardTitle>Student Registration</CardTitle>
          <CardDescription>
            Fill out the fields below to register a new student.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="name" className="block text-sm font-medium text-slate-700">
                Name
              </label>
              <input
                id="name"
                type="text"
                placeholder="Enter student name"
                aria-invalid={errors.name ? 'true' : 'false'}
                className={`w-full rounded-md border px-3 py-2 text-sm outline-none transition focus:ring-2 ${errors.name
                    ? 'border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-slate-900 focus:ring-slate-200'
                  }`}
                {...register('name')}
              />
              {errors.name && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="student@example.com"
                aria-invalid={errors.email ? 'true' : 'false'}
                className={`w-full rounded-md border px-3 py-2 text-sm outline-none transition focus:ring-2 ${errors.email
                    ? 'border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-slate-900 focus:ring-slate-200'
                  }`}
                {...register('email')}
              />
              {errors.email && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="age" className="block text-sm font-medium text-slate-700">
                Age
              </label>
              <input
                id="age"
                type="number"
                placeholder="Enter age"
                aria-invalid={errors.age ? 'true' : 'false'}
                className={`w-full rounded-md border px-3 py-2 text-sm outline-none transition focus:ring-2 ${errors.age
                    ? 'border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-slate-900 focus:ring-slate-200'
                  }`}
                {...register('age')}
              />
              {errors.age && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {errors.age.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="Minimum 8 characters"
                aria-invalid={errors.password ? 'true' : 'false'}
                className={`w-full rounded-md border px-3 py-2 text-sm outline-none transition focus:ring-2 ${errors.password
                    ? 'border-red-500 focus:ring-red-200'
                    : 'border-slate-300 focus:border-slate-900 focus:ring-slate-200'
                  }`}
                {...register('password')}
              />
              {errors.password && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              Register Student
            </Button>
          </form>

          {submittedStudent && (
            <div
              className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"
              role="status"
            >
              <p className="font-semibold">Registration Successful!</p>
              <p>Name: {submittedStudent.name}</p>
              <p>Email: {submittedStudent.email}</p>
              <p>Age: {submittedStudent.age}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
