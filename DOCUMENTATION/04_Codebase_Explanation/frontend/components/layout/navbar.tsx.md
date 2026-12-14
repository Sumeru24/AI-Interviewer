# File: `frontend/components/layout/navbar.tsx`

## 1. File Path

- Repository path: `frontend/components/layout/navbar.tsx`
- Source file line count: 210

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { useState } from 'react';` |
| 2 | `import { useRouter, usePathname } from 'next/navigation';` |
| 3 | `import Link from 'next/link';` |
| 4 | `import { useAuthStore } from '@/lib/store/auth-store';` |
| 5 | `import { Button } from '@/components/ui/button';` |
| 6 | `import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';` |
| 7 | `import { cn } from '@/lib/utils';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 33 | Function/export | `Navbar` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { useState } from 'react';` |
| 4 | `import { useRouter, usePathname } from 'next/navigation';` |
| 5 | `import Link from 'next/link';` |
| 6 | `import { useAuthStore } from '@/lib/store/auth-store';` |
| 7 | `import {` |
| 8 | `  LayoutDashboard,` |
| 9 | `  MessageSquare,` |
| 10 | `  FileText,` |
| 11 | `  Loader2,` |
| 12 | `  LogOut,` |
| 13 | `  User,` |
| 14 | `} from 'lucide-react';` |
| 15 | `import { Button } from '@/components/ui/button';` |
| 16 | `import {` |
| 17 | `  DropdownMenu,` |
| 18 | `  DropdownMenuContent,` |
| 19 | `  DropdownMenuItem,` |
| 20 | `  DropdownMenuLabel,` |
| 21 | `  DropdownMenuSeparator,` |
| 22 | `  DropdownMenuTrigger,` |
| 23 | `} from '@/components/ui/dropdown-menu';` |
| 24 | `import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';` |
| 25 | `import { cn } from '@/lib/utils';` |
| 26 | `` |
| 27 | `const navigation = [` |
| 28 | `  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },` |
| 29 | `  { name: 'Interviews', href: '/dashboard/interviews', icon: MessageSquare },` |
| 30 | `  { name: 'Resumes', href: '/resumes', icon: FileText },` |
| 31 | `];` |
| 32 | `` |
| 33 | `export function Navbar() {` |
| 34 | `  const router = useRouter();` |
| 35 | `  const pathname = usePathname();` |
| 36 | `  const { user, logout, isAuthenticated } = useAuthStore();` |
| 37 | `  const [isLoggingOut, setIsLoggingOut] = useState(false);` |
| 38 | `` |
| 39 | `  // Hide navbar on auth pages and the Google callback screen.` |
| 40 | `  if (` |
| 41 | `    pathname?.startsWith('/login') \|\|` |
| 42 | `    pathname?.startsWith('/register') \|\|` |
| 43 | `    pathname?.startsWith('/auth')` |
| 44 | `  ) {` |
| 45 | `    return null;` |
| 46 | `  }` |
| 47 | `` |
| 48 | `  // Show simplified navbar on landing page when not authenticated` |
| 49 | `  if (!isAuthenticated && pathname === '/') {` |
| 50 | `    return (` |
| 51 | `      &lt;header className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/85 backdrop-blur-xl"&gt;` |
| 52 | `        &lt;div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 md:px-10"&gt;` |
| 53 | `          &lt;Link href="/" className="group flex items-center space-x-2"&gt;` |
| 54 | `            &lt;div className="pulse-ring flex h-9 w-9 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 transition-transform group-hover:rotate-3 group-hover:scale-105"&gt;` |
| 55 | `              &lt;MessageSquare className="h-5 w-5 text-primary" /&gt;` |
| 56 | `            &lt;/div&gt;` |
| 57 | `            &lt;span className="text-lg font-semibold tracking-tight"&gt;InterviewAI&lt;/span&gt;` |
| 58 | `          &lt;/Link&gt;` |
| 59 | `          &lt;nav className="hidden items-center gap-7 text-sm font-medium text-muted-foreground md:flex"&gt;` |
| 60 | `            &lt;Link href="#how-it-works" className="transition-colors hover:text-foreground"&gt;How it works&lt;/Link&gt;` |
| 61 | `            &lt;Link href="#features" className="transition-colors hover:text-foreground"&gt;Features&lt;/Link&gt;` |
| 62 | `            &lt;Link href="#interview-types" className="transition-colors hover:text-foreground"&gt;Interview types&lt;/Link&gt;` |
| 63 | `          &lt;/nav&gt;` |
| 64 | `          &lt;div className="flex items-center gap-2"&gt;` |
| 65 | `            &lt;Button variant="ghost" className="hidden sm:inline-flex" asChild&gt;` |
| 66 | `              &lt;Link href="/login"&gt;Sign In&lt;/Link&gt;` |
| 67 | `            &lt;/Button&gt;` |
| 68 | `            &lt;Button asChild&gt;` |
| 69 | `              &lt;Link href="/register"&gt;Get started&lt;/Link&gt;` |
| 70 | `            &lt;/Button&gt;` |
| 71 | `          &lt;/div&gt;` |
| 72 | `        &lt;/div&gt;` |
| 73 | `      &lt;/header&gt;` |
| 74 | `    );` |
| 75 | `  }` |
| 76 | `` |
| 77 | `  // Don't show navbar if not authenticated on other pages` |
| 78 | `  if (!isAuthenticated) {` |
| 79 | `    return null;` |
| 80 | `  }` |
| 81 | `` |
| 82 | `  const handleLogout = async () =&gt; {` |
| 83 | `    if (isLoggingOut) return;` |
| 84 | `    setIsLoggingOut(true);` |
| 85 | `    await logout();` |
| 86 | `    router.replace('/login');` |
| 87 | `  };` |
| 88 | `` |
| 89 | `  const getUserInitials = () =&gt; {` |
| 90 | `    const name = user?.full_name \|\| user?.email;` |
| 91 | `    if (!name) return 'U';` |
| 92 | `    return name` |
| 93 | `      .split(' ')` |
| 94 | `      .map((n) =&gt; n[0])` |
| 95 | `      .join('')` |
| 96 | `      .toUpperCase()` |
| 97 | `      .slice(0, 2);` |
| 98 | `  };` |
| 99 | `` |
| 100 | `  return (` |
| 101 | `    &lt;header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"&gt;` |
| 102 | `      &lt;div className="container flex h-16 items-center justify-between px-4"&gt;` |
| 103 | `        {/* Logo */}` |
| 104 | `        &lt;Link href="/dashboard" className="flex items-center space-x-2"&gt;` |
| 105 | `          &lt;div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/20 bg-primary/10"&gt;` |
| 106 | `            &lt;MessageSquare className="h-5 w-5 text-primary" /&gt;` |
| 107 | `          &lt;/div&gt;` |
| 108 | `          &lt;span className="text-lg font-semibold tracking-tight"&gt;InterviewAI&lt;/span&gt;` |
| 109 | `        &lt;/Link&gt;` |
| 110 | `` |
| 111 | `        {/* Navigation */}` |
| 112 | `        &lt;nav className="hidden items-center gap-1 rounded-full border border-border bg-muted/40 p-1 md:flex"&gt;` |
| 113 | `          {navigation.map((item) =&gt; {` |
| 114 | `            const isActive = pathname === item.href \|\| pathname?.startsWith(item.href + '/');` |
| 115 | `            return (` |
| 116 | `              &lt;Link` |
| 117 | `                key={item.name}` |
| 118 | `                href={item.href}` |
| 119 | `                className={cn(` |
| 120 | `                  'flex items-center space-x-2 rounded-full px-4 py-2 text-sm font-medium transition-colors',` |
| 121 | `                  isActive` |
| 122 | `                    ? 'bg-primary text-primary-foreground'` |
| 123 | `                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'` |
| 124 | `                )}` |
| 125 | `              &gt;` |
| 126 | `                &lt;item.icon className="h-4 w-4" /&gt;` |
| 127 | `                &lt;span&gt;{item.name}&lt;/span&gt;` |
| 128 | `              &lt;/Link&gt;` |
| 129 | `            );` |
| 130 | `          })}` |
| 131 | `        &lt;/nav&gt;` |
| 132 | `` |
| 133 | `        {/* User Menu */}` |
| 134 | `        &lt;DropdownMenu&gt;` |
| 135 | `          &lt;DropdownMenuTrigger asChild&gt;` |
| 136 | `            &lt;Button` |
| 137 | `              variant="ghost"` |
| 138 | `              className="flex items-center space-x-2"` |
| 139 | `              disabled={isLoggingOut}` |
| 140 | `            &gt;` |
| 141 | `              &lt;Avatar className="h-8 w-8"&gt;` |
| 142 | `                {user?.avatar_url && (` |
| 143 | `                  &lt;AvatarImage` |
| 144 | `                    src={user.avatar_url}` |
| 145 | `                    alt={user.full_name \|\| 'Profile picture'}` |
| 146 | `                    referrerPolicy="no-referrer"` |
| 147 | `                  /&gt;` |
| 148 | `                )}` |
| 149 | `                &lt;AvatarFallback&gt;{getUserInitials()}&lt;/AvatarFallback&gt;` |
| 150 | `              &lt;/Avatar&gt;` |
| 151 | `              &lt;span className="hidden md:block text-sm font-medium"&gt;{user?.full_name \|\| 'User'}&lt;/span&gt;` |
| 152 | `            &lt;/Button&gt;` |
| 153 | `          &lt;/DropdownMenuTrigger&gt;` |
| 154 | `          &lt;DropdownMenuContent align="end" className="w-64"&gt;` |
| 155 | `            &lt;DropdownMenuLabel className="font-normal"&gt;` |
| 156 | `              &lt;div className="flex flex-col space-y-1"&gt;` |
| 157 | `                &lt;p className="text-sm font-medium leading-none"&gt;` |
| 158 | `                  {user?.full_name \|\| 'User'}` |
| 159 | `                &lt;/p&gt;` |
| 160 | `                {user?.email && (` |
| 161 | `                  &lt;p className="text-xs leading-none text-muted-foreground"&gt;` |
| 162 | `                    {user.email}` |
| 163 | `                  &lt;/p&gt;` |
| 164 | `                )}` |
| 165 | `              &lt;/div&gt;` |
| 166 | `            &lt;/DropdownMenuLabel&gt;` |
| 167 | `            &lt;DropdownMenuSeparator /&gt;` |
| 168 | `            &lt;DropdownMenuItem&gt;` |
| 169 | `              &lt;User className="mr-2 h-4 w-4" /&gt;` |
| 170 | `              Profile` |
| 171 | `            &lt;/DropdownMenuItem&gt;` |
| 172 | `            &lt;DropdownMenuSeparator /&gt;` |
| 173 | `            &lt;DropdownMenuItem` |
| 174 | `              onClick={handleLogout}` |
| 175 | `              disabled={isLoggingOut}` |
| 176 | `              className="text-destructive"` |
| 177 | `            &gt;` |
| 178 | `              {isLoggingOut ? (` |
| 179 | `                &lt;Loader2 className="mr-2 h-4 w-4 animate-spin" /&gt;` |
| 180 | `              ) : (` |
| 181 | `                &lt;LogOut className="mr-2 h-4 w-4" /&gt;` |
| 182 | `              )}` |
| 183 | `              {isLoggingOut ? 'Signing out...' : 'Log out'}` |
| 184 | `            &lt;/DropdownMenuItem&gt;` |
| 185 | `          &lt;/DropdownMenuContent&gt;` |
| 186 | `        &lt;/DropdownMenu&gt;` |
| 187 | `      &lt;/div&gt;` |
| 188 | `      &lt;nav className="flex items-center gap-2 overflow-x-auto border-t border-border/70 px-4 py-2 md:hidden"&gt;` |
| 189 | `        {navigation.map((item) =&gt; {` |
| 190 | `          const isActive = pathname === item.href \|\| pathname?.startsWith(item.href + '/');` |
| 191 | `          return (` |
| 192 | `            &lt;Link` |
| 193 | `              key={item.name}` |
| 194 | `              href={item.href}` |
| 195 | `              className={cn(` |
| 196 | `                'flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-xs font-medium transition-colors',` |
| 197 | `                isActive` |
| 198 | `                  ? 'bg-primary text-primary-foreground'` |
| 199 | `                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'` |
| 200 | `              )}` |
| 201 | `            &gt;` |
| 202 | `              &lt;item.icon className="h-3.5 w-3.5" /&gt;` |
| 203 | `              &lt;span&gt;{item.name}&lt;/span&gt;` |
| 204 | `            &lt;/Link&gt;` |
| 205 | `          );` |
| 206 | `        })}` |
| 207 | `      &lt;/nav&gt;` |
| 208 | `    &lt;/header&gt;` |
| 209 | `  );` |
| 210 | `}` |

## 7. Variables and Data Structures

Variables, parameters, typed state, JSX props, Pydantic fields, or SQLAlchemy fields appear in the numbered source map. Read the declaration and the surrounding control flow together.

## 8. Input and Output

- Inputs may include HTTP data, user actions, state dictionaries, database entities, provider responses, or code strings.
- Outputs may include rendered UI, Pydantic/JSON responses, database mutations, graph state, Docker results, or logs.
- Exact input/output names are identified in the source map and symbol table.

## 9. Logic and Algorithms

Follow the source top-down:

1. declarations/imports establish dependencies;
2. functions/classes define behavior;
3. conditionals and loops implement decisions;
4. calls update database/AI/voice/UI state;
5. returned values become route responses or component output.

## 10. Execution Flow

Trace calls into this file from a route, page, graph, LiveKit session, or test. In frontend files, export a component/function and use it from an importing module. In backend files, FastAPI, LangGraph, or SQLAlchemy calls may invoke it.

## 11. Dependencies on Other Files

The import/dependency table is the direct evidence. Remove or change a dependency only after checking callers and circular imports.

## 12. Contribution to the Complete Project

This source unit supplies a verified implementation responsibility. It is not a standalone feature by itself; it participates in the higher-level flow described in sections 5, 7, 8, 11, and 12.

## 13. Practical Example

Use the source in context: start the relevant route/page/graph step, provide valid input, and observe the output or persisted state named in this file.

Example debugging procedure:

1. set breakpoints at its first and last meaningful lines;
2. inspect actual input;
3. step through branch decisions;
4. inspect state after the call;
5. confirm the resulting response or UI.

## 14. Possible Viva Questions

- What is the purpose of this file?
- Which system component owns this responsibility?
- Which symbols in this file are most important?
- What input does it receive?
- What output or side effect does it produce?
- Which other files does it depend on?
- What would break if this file were removed?
- What would happen if one of its external dependencies failed?
- How would you test this file?

## 15. Modification Impact

- **Remove the file:** imports or route/component registration can fail immediately.
- **Change function behavior:** callers may receive wrong state, UI, or API output.
- **Change types/schema:** Pydantic or TypeScript consumers may validate differently.
- **Change external calls:** latency, fallback, credentials, and error handling change.
- **Change persistence:** database and state conversion may become inconsistent.
