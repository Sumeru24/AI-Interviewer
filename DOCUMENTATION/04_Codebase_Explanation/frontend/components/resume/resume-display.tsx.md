# File: `frontend/components/resume/resume-display.tsx`

## 1. File Path

- Repository path: `frontend/components/resume/resume-display.tsx`
- Source file line count: 354

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 1 | `import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';` |
| 2 | `import { Badge } from '@/components/ui/badge';` |
| 3 | `import { Separator } from '@/components/ui/separator';` |
| 4 | `import { Briefcase, GraduationCap, Code, User, FileText, Calendar, MapPin } from 'lucide-react';` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 22 | Function/export | `ResumeDisplay` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `'use client';` |
| 2 | `` |
| 3 | `import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';` |
| 4 | `import { Badge } from '@/components/ui/badge';` |
| 5 | `import { Separator } from '@/components/ui/separator';` |
| 6 | `import { Briefcase, GraduationCap, Code, User, FileText, Calendar, MapPin } from 'lucide-react';` |
| 7 | `` |
| 8 | `interface ResumeData {` |
| 9 | `  profile?: string;` |
| 10 | `  experience?: string;` |
| 11 | `  education?: string;` |
| 12 | `  projects?: string;` |
| 13 | `  hobbies?: string;` |
| 14 | `  skills?: string[];` |
| 15 | `}` |
| 16 | `` |
| 17 | `interface ResumeDisplayProps {` |
| 18 | `  resumeData: ResumeData \| any;` |
| 19 | `  fileName: string;` |
| 20 | `}` |
| 21 | `` |
| 22 | `export function ResumeDisplay({ resumeData, fileName }: ResumeDisplayProps) {` |
| 23 | `  // Parse resume data - handle both string and object formats` |
| 24 | `  const data: ResumeData = typeof resumeData === 'string' ` |
| 25 | `    ? JSON.parse(resumeData) ` |
| 26 | `    : resumeData \|\| {};` |
| 27 | `` |
| 28 | `  // Extract profile/summary` |
| 29 | `  const profile = data.profile \|\| '';` |
| 30 | `` |
| 31 | `  // Parse experience entries (split by newlines or company patterns)` |
| 32 | `  const parseExperience = (exp: string \| undefined): Array&lt;{` |
| 33 | `    company?: string;` |
| 34 | `    role?: string;` |
| 35 | `    period?: string;` |
| 36 | `    location?: string;` |
| 37 | `    description?: string;` |
| 38 | `  }&gt; =&gt; {` |
| 39 | `    if (!exp) return [];` |
| 40 | `    ` |
| 41 | `    // Try to split by company name patterns or newlines` |
| 42 | `    const entries: Array&lt;{ company?: string; role?: string; period?: string; location?: string; description?: string }&gt; = [];` |
| 43 | `    const lines = exp.split('\n').filter(l =&gt; l.trim());` |
| 44 | `    ` |
| 45 | `    let currentEntry: any = {};` |
| 46 | `    for (const line of lines) {` |
| 47 | `      const trimmed = line.trim();` |
| 48 | `      if (!trimmed) continue;` |
| 49 | `      ` |
| 50 | `      // Check if line looks like a company name (capitalized, short)` |
| 51 | `      if (trimmed.length &lt; 50 && /^[A-Z]/.test(trimmed) && !trimmed.includes('•') && !trimmed.includes('-')) {` |
| 52 | `        if (currentEntry.company) entries.push(currentEntry);` |
| 53 | `        currentEntry = { company: trimmed };` |
| 54 | `      }` |
| 55 | `      // Check if line looks like a role (contains common role keywords)` |
| 56 | `      else if (/Senior\|Junior\|Lead\|Engineer\|Developer\|Manager\|Consultant\|Director/i.test(trimmed) && trimmed.length &lt; 100) {` |
| 57 | `        currentEntry.role = trimmed;` |
| 58 | `      }` |
| 59 | `      // Check if line looks like a period (contains dates or months)` |
| 60 | `      else if (/\d{4}\|\b(Jan\|Feb\|Mar\|Apr\|May\|Jun\|Jul\|Aug\|Sep\|Oct\|Nov\|Dec)\b/i.test(trimmed) && trimmed.length &lt; 50) {` |
| 61 | `        currentEntry.period = trimmed;` |
| 62 | `      }` |
| 63 | `      // Check if line looks like location` |
| 64 | `      else if (/Remote\|Bangalore\|Mumbai\|Delhi\|Pune\|Hyderabad\|Chennai\|USA\|India/i.test(trimmed) && trimmed.length &lt; 50) {` |
| 65 | `        currentEntry.location = trimmed;` |
| 66 | `      }` |
| 67 | `      // Otherwise, it's likely description` |
| 68 | `      else {` |
| 69 | `        if (!currentEntry.description) {` |
| 70 | `          currentEntry.description = trimmed;` |
| 71 | `        } else {` |
| 72 | `          currentEntry.description += ' ' + trimmed;` |
| 73 | `        }` |
| 74 | `      }` |
| 75 | `    }` |
| 76 | `    if (currentEntry.company) entries.push(currentEntry);` |
| 77 | `    ` |
| 78 | `    // Fallback: if no structured parsing worked, show as paragraphs` |
| 79 | `    if (entries.length === 0) {` |
| 80 | `      return lines.map((line, idx) =&gt; ({ description: line }));` |
| 81 | `    }` |
| 82 | `    ` |
| 83 | `    return entries;` |
| 84 | `  };` |
| 85 | `` |
| 86 | `  // Parse education` |
| 87 | `  const parseEducation = (edu: string \| undefined): Array&lt;{` |
| 88 | `    institution?: string;` |
| 89 | `    degree?: string;` |
| 90 | `    period?: string;` |
| 91 | `    location?: string;` |
| 92 | `  }&gt; =&gt; {` |
| 93 | `    if (!edu) return [];` |
| 94 | `    const lines = edu.split('\n').filter(l =&gt; l.trim());` |
| 95 | `    return lines.map(line =&gt; {` |
| 96 | `      // Try to extract institution, degree, period` |
| 97 | `      const parts = line.split(',').map(p =&gt; p.trim());` |
| 98 | `      return {` |
| 99 | `        institution: parts[0] \|\| line,` |
| 100 | `        degree: parts[1] \|\| undefined,` |
| 101 | `        period: parts[2] \|\| undefined,` |
| 102 | `      };` |
| 103 | `    });` |
| 104 | `  };` |
| 105 | `` |
| 106 | `  // Extract skills from hobbies or separate skills field` |
| 107 | `  const extractSkills = (): string[] =&gt; {` |
| 108 | `    if (data.skills && Array.isArray(data.skills)) {` |
| 109 | `      return data.skills;` |
| 110 | `    }` |
| 111 | `    if (data.hobbies) {` |
| 112 | `      // Try to extract skills from hobbies field (often contains "Skills: ...")` |
| 113 | `      const skillsMatch = data.hobbies.match(/Skills?:\s*([^,\n]+(?:,\s*[^,\n]+)*)/i);` |
| 114 | `      if (skillsMatch) {` |
| 115 | `        return skillsMatch[1].split(',').map(s =&gt; s.trim()).filter(Boolean);` |
| 116 | `      }` |
| 117 | `    }` |
| 118 | `    return [];` |
| 119 | `  };` |
| 120 | `` |
| 121 | `  const experienceEntries = parseExperience(data.experience);` |
| 122 | `  const educationEntries = parseEducation(data.education);` |
| 123 | `  const skills = extractSkills();` |
| 124 | `` |
| 125 | `  return (` |
| 126 | `    &lt;div className="max-w-5xl mx-auto space-y-6"&gt;` |
| 127 | `      {/* Header */}` |
| 128 | `      &lt;Card className="border-2"&gt;` |
| 129 | `        &lt;CardHeader className="pb-4"&gt;` |
| 130 | `          &lt;div className="flex items-start justify-between"&gt;` |
| 131 | `            &lt;div className="flex-1"&gt;` |
| 132 | `              &lt;CardTitle className="text-3xl font-bold mb-2"&gt;{fileName.replace('.pdf', '')}&lt;/CardTitle&gt;` |
| 133 | `              &lt;div className="flex items-center gap-4 text-sm text-muted-foreground"&gt;` |
| 134 | `                &lt;div className="flex items-center gap-1"&gt;` |
| 135 | `                  &lt;FileText className="h-4 w-4" /&gt;` |
| 136 | `                  &lt;span&gt;Resume&lt;/span&gt;` |
| 137 | `                &lt;/div&gt;` |
| 138 | `                &lt;Separator orientation="vertical" className="h-4" /&gt;` |
| 139 | `                &lt;span&gt;Analyzed and Formatted&lt;/span&gt;` |
| 140 | `              &lt;/div&gt;` |
| 141 | `            &lt;/div&gt;` |
| 142 | `          &lt;/div&gt;` |
| 143 | `        &lt;/CardHeader&gt;` |
| 144 | `      &lt;/Card&gt;` |
| 145 | `` |
| 146 | `      {/* Profile/Summary */}` |
| 147 | `      {profile && (` |
| 148 | `        &lt;Card&gt;` |
| 149 | `          &lt;CardHeader className="pb-3"&gt;` |
| 150 | `            &lt;div className="flex items-center gap-2"&gt;` |
| 151 | `              &lt;User className="h-5 w-5 text-primary" /&gt;` |
| 152 | `              &lt;CardTitle className="text-xl"&gt;Professional Summary&lt;/CardTitle&gt;` |
| 153 | `            &lt;/div&gt;` |
| 154 | `          &lt;/CardHeader&gt;` |
| 155 | `          &lt;CardContent&gt;` |
| 156 | `            &lt;p className="text-base leading-relaxed text-foreground whitespace-pre-wrap"&gt;` |
| 157 | `              {profile}` |
| 158 | `            &lt;/p&gt;` |
| 159 | `          &lt;/CardContent&gt;` |
| 160 | `        &lt;/Card&gt;` |
| 161 | `      )}` |
| 162 | `` |
| 163 | `      {/* Skills */}` |
| 164 | `      {skills.length &gt; 0 && (` |
| 165 | `        &lt;Card&gt;` |
| 166 | `          &lt;CardHeader className="pb-3"&gt;` |
| 167 | `            &lt;div className="flex items-center gap-2"&gt;` |
| 168 | `              &lt;Code className="h-5 w-5 text-primary" /&gt;` |
| 169 | `              &lt;CardTitle className="text-xl"&gt;Skills & Technologies&lt;/CardTitle&gt;` |
| 170 | `            &lt;/div&gt;` |
| 171 | `          &lt;/CardHeader&gt;` |
| 172 | `          &lt;CardContent&gt;` |
| 173 | `            &lt;div className="flex flex-wrap gap-2"&gt;` |
| 174 | `              {skills.map((skill, idx) =&gt; (` |
| 175 | `                &lt;Badge key={idx} variant="secondary" className="text-sm px-3 py-1"&gt;` |
| 176 | `                  {skill}` |
| 177 | `                &lt;/Badge&gt;` |
| 178 | `              ))}` |
| 179 | `            &lt;/div&gt;` |
| 180 | `          &lt;/CardContent&gt;` |
| 181 | `        &lt;/Card&gt;` |
| 182 | `      )}` |
| 183 | `` |
| 184 | `      {/* Experience */}` |
| 185 | `      {experienceEntries.length &gt; 0 && (` |
| 186 | `        &lt;Card&gt;` |
| 187 | `          &lt;CardHeader className="pb-3"&gt;` |
| 188 | `            &lt;div className="flex items-center gap-2"&gt;` |
| 189 | `              &lt;Briefcase className="h-5 w-5 text-primary" /&gt;` |
| 190 | `              &lt;CardTitle className="text-xl"&gt;Work Experience&lt;/CardTitle&gt;` |
| 191 | `            &lt;/div&gt;` |
| 192 | `          &lt;/CardHeader&gt;` |
| 193 | `          &lt;CardContent&gt;` |
| 194 | `            &lt;div className="space-y-6"&gt;` |
| 195 | `              {experienceEntries.map((entry, idx) =&gt; (` |
| 196 | `                &lt;div key={idx} className="relative pl-8 pb-6 last:pb-0"&gt;` |
| 197 | `                  {/* Timeline indicator */}` |
| 198 | `                  &lt;div className="absolute left-0 top-1.5 w-3 h-3 rounded-full bg-primary border-2 border-background" /&gt;` |
| 199 | `                  {idx &lt; experienceEntries.length - 1 && (` |
| 200 | `                    &lt;div className="absolute left-1.5 top-5 bottom-0 w-0.5 bg-border" /&gt;` |
| 201 | `                  )}` |
| 202 | `                  ` |
| 203 | `                  &lt;div className="space-y-2"&gt;` |
| 204 | `                    {entry.role && (` |
| 205 | `                      &lt;h3 className="text-lg font-semibold text-foreground"&gt;{entry.role}&lt;/h3&gt;` |
| 206 | `                    )}` |
| 207 | `                    &lt;div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground"&gt;` |
| 208 | `                      {entry.company && (` |
| 209 | `                        &lt;div className="flex items-center gap-1 font-medium text-foreground"&gt;` |
| 210 | `                          &lt;Briefcase className="h-3 w-3" /&gt;` |
| 211 | `                          &lt;span&gt;{entry.company}&lt;/span&gt;` |
| 212 | `                        &lt;/div&gt;` |
| 213 | `                      )}` |
| 214 | `                      {entry.period && (` |
| 215 | `                        &lt;div className="flex items-center gap-1"&gt;` |
| 216 | `                          &lt;Calendar className="h-3 w-3" /&gt;` |
| 217 | `                          &lt;span&gt;{entry.period}&lt;/span&gt;` |
| 218 | `                        &lt;/div&gt;` |
| 219 | `                      )}` |
| 220 | `                      {entry.location && (` |
| 221 | `                        &lt;div className="flex items-center gap-1"&gt;` |
| 222 | `                          &lt;MapPin className="h-3 w-3" /&gt;` |
| 223 | `                          &lt;span&gt;{entry.location}&lt;/span&gt;` |
| 224 | `                        &lt;/div&gt;` |
| 225 | `                      )}` |
| 226 | `                    &lt;/div&gt;` |
| 227 | `                    {entry.description && (` |
| 228 | `                      &lt;p className="text-sm text-foreground leading-relaxed mt-2 whitespace-pre-wrap"&gt;` |
| 229 | `                        {entry.description}` |
| 230 | `                      &lt;/p&gt;` |
| 231 | `                    )}` |
| 232 | `                  &lt;/div&gt;` |
| 233 | `                &lt;/div&gt;` |
| 234 | `              ))}` |
| 235 | `            &lt;/div&gt;` |
| 236 | `          &lt;/CardContent&gt;` |
| 237 | `        &lt;/Card&gt;` |
| 238 | `      )}` |
| 239 | `` |
| 240 | `      {/* Fallback: Raw experience if parsing didn't work */}` |
| 241 | `      {data.experience && experienceEntries.length === 0 && (` |
| 242 | `        &lt;Card&gt;` |
| 243 | `          &lt;CardHeader className="pb-3"&gt;` |
| 244 | `            &lt;div className="flex items-center gap-2"&gt;` |
| 245 | `              &lt;Briefcase className="h-5 w-5 text-primary" /&gt;` |
| 246 | `              &lt;CardTitle className="text-xl"&gt;Work Experience&lt;/CardTitle&gt;` |
| 247 | `            &lt;/div&gt;` |
| 248 | `          &lt;/CardHeader&gt;` |
| 249 | `          &lt;CardContent&gt;` |
| 250 | `            &lt;div className="prose prose-sm max-w-none"&gt;` |
| 251 | `              &lt;p className="text-base leading-relaxed whitespace-pre-wrap text-foreground"&gt;` |
| 252 | `                {data.experience}` |
| 253 | `              &lt;/p&gt;` |
| 254 | `            &lt;/div&gt;` |
| 255 | `          &lt;/CardContent&gt;` |
| 256 | `        &lt;/Card&gt;` |
| 257 | `      )}` |
| 258 | `` |
| 259 | `      {/* Education */}` |
| 260 | `      {educationEntries.length &gt; 0 && (` |
| 261 | `        &lt;Card&gt;` |
| 262 | `          &lt;CardHeader className="pb-3"&gt;` |
| 263 | `            &lt;div className="flex items-center gap-2"&gt;` |
| 264 | `              &lt;GraduationCap className="h-5 w-5 text-primary" /&gt;` |
| 265 | `              &lt;CardTitle className="text-xl"&gt;Education&lt;/CardTitle&gt;` |
| 266 | `            &lt;/div&gt;` |
| 267 | `          &lt;/CardHeader&gt;` |
| 268 | `          &lt;CardContent&gt;` |
| 269 | `            &lt;div className="space-y-4"&gt;` |
| 270 | `              {educationEntries.map((entry, idx) =&gt; (` |
| 271 | `                &lt;div key={idx} className="space-y-1"&gt;` |
| 272 | `                  {entry.degree && (` |
| 273 | `                    &lt;h3 className="text-lg font-semibold text-foreground"&gt;{entry.degree}&lt;/h3&gt;` |
| 274 | `                  )}` |
| 275 | `                  &lt;div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground"&gt;` |
| 276 | `                    {entry.institution && (` |
| 277 | `                      &lt;span className="font-medium text-foreground"&gt;{entry.institution}&lt;/span&gt;` |
| 278 | `                    )}` |
| 279 | `                    {entry.period && (` |
| 280 | `                      &lt;span className="flex items-center gap-1"&gt;` |
| 281 | `                        &lt;Calendar className="h-3 w-3" /&gt;` |
| 282 | `                        {entry.period}` |
| 283 | `                      &lt;/span&gt;` |
| 284 | `                    )}` |
| 285 | `                    {entry.location && (` |
| 286 | `                      &lt;span className="flex items-center gap-1"&gt;` |
| 287 | `                        &lt;MapPin className="h-3 w-3" /&gt;` |
| 288 | `                        {entry.location}` |
| 289 | `                      &lt;/span&gt;` |
| 290 | `                    )}` |
| 291 | `                  &lt;/div&gt;` |
| 292 | `                &lt;/div&gt;` |
| 293 | `              ))}` |
| 294 | `            &lt;/div&gt;` |
| 295 | `          &lt;/CardContent&gt;` |
| 296 | `        &lt;/Card&gt;` |
| 297 | `      )}` |
| 298 | `` |
| 299 | `      {/* Fallback: Raw education */}` |
| 300 | `      {data.education && educationEntries.length === 0 && (` |
| 301 | `        &lt;Card&gt;` |
| 302 | `          &lt;CardHeader className="pb-3"&gt;` |
| 303 | `            &lt;div className="flex items-center gap-2"&gt;` |
| 304 | `              &lt;GraduationCap className="h-5 w-5 text-primary" /&gt;` |
| 305 | `              &lt;CardTitle className="text-xl"&gt;Education&lt;/CardTitle&gt;` |
| 306 | `            &lt;/div&gt;` |
| 307 | `          &lt;/CardHeader&gt;` |
| 308 | `          &lt;CardContent&gt;` |
| 309 | `            &lt;p className="text-base leading-relaxed whitespace-pre-wrap text-foreground"&gt;` |
| 310 | `              {data.education}` |
| 311 | `            &lt;/p&gt;` |
| 312 | `          &lt;/CardContent&gt;` |
| 313 | `        &lt;/Card&gt;` |
| 314 | `      )}` |
| 315 | `` |
| 316 | `      {/* Projects */}` |
| 317 | `      {data.projects && (` |
| 318 | `        &lt;Card&gt;` |
| 319 | `          &lt;CardHeader className="pb-3"&gt;` |
| 320 | `            &lt;div className="flex items-center gap-2"&gt;` |
| 321 | `              &lt;Code className="h-5 w-5 text-primary" /&gt;` |
| 322 | `              &lt;CardTitle className="text-xl"&gt;Projects&lt;/CardTitle&gt;` |
| 323 | `            &lt;/div&gt;` |
| 324 | `          &lt;/CardHeader&gt;` |
| 325 | `          &lt;CardContent&gt;` |
| 326 | `            &lt;div className="prose prose-sm max-w-none"&gt;` |
| 327 | `              &lt;p className="text-base leading-relaxed whitespace-pre-wrap text-foreground"&gt;` |
| 328 | `                {data.projects}` |
| 329 | `              &lt;/p&gt;` |
| 330 | `            &lt;/div&gt;` |
| 331 | `          &lt;/CardContent&gt;` |
| 332 | `        &lt;/Card&gt;` |
| 333 | `      )}` |
| 334 | `` |
| 335 | `      {/* Additional Information / Hobbies */}` |
| 336 | `      {data.hobbies && !data.hobbies.includes('Skills:') && (` |
| 337 | `        &lt;Card&gt;` |
| 338 | `          &lt;CardHeader className="pb-3"&gt;` |
| 339 | `            &lt;div className="flex items-center gap-2"&gt;` |
| 340 | `              &lt;User className="h-5 w-5 text-primary" /&gt;` |
| 341 | `              &lt;CardTitle className="text-xl"&gt;Additional Information&lt;/CardTitle&gt;` |
| 342 | `            &lt;/div&gt;` |
| 343 | `          &lt;/CardHeader&gt;` |
| 344 | `          &lt;CardContent&gt;` |
| 345 | `            &lt;p className="text-base leading-relaxed whitespace-pre-wrap text-foreground"&gt;` |
| 346 | `              {data.hobbies.replace(/Skills?:\s*/i, '')}` |
| 347 | `            &lt;/p&gt;` |
| 348 | `          &lt;/CardContent&gt;` |
| 349 | `        &lt;/Card&gt;` |
| 350 | `      )}` |
| 351 | `    &lt;/div&gt;` |
| 352 | `  );` |
| 353 | `}` |
| 354 | `` |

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
