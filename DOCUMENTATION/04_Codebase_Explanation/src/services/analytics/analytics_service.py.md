# File: `src/services/analytics/analytics_service.py`

## 1. File Path

- Repository path: `src/services/analytics/analytics_service.py`
- Source file line count: 502

## 2. Purpose

This file is an implemented part of the project. It contributes to the complete system through the symbols and dependencies listed below. The exact responsibility depends on whether it is an API route, component, model, service, agent, schema, test, or migration.

## 3. Responsibility in the Complete System

The file is referenced by or participates in application startup, route handling, UI rendering, state persistence, AI/voice orchestration, reporting, testing, or database migration. Use the symbol table and numbered source map to trace its role.

## 4. Imports and Dependencies

| Line | Import/dependency |
|---|---|
| 3 | `from typing import List, Dict, Any, Optional` |
| 4 | `from datetime import datetime, timedelta` |
| 5 | `from collections import defaultdict` |
| 6 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 7 | `from sqlalchemy import select, func` |
| 9 | `from src.models.interview import Interview` |
| 10 | `from src.models.user import User` |

## 5. Classes, Functions, and Exports

| Line | Kind | Symbol |
|---|---|---|
| 13 | Class | `InterviewAnalytics` |
| 16 | Async function | `get_user_analytics` |
| 123 | Async function | `get_skill_progression` |
| 206 | Async function | `get_skill_averages` |
| 269 | Async function | `get_skill_comparison` |
| 328 | Async function | `get_skill_breakdown` |
| 399 | Async function | `get_interview_insights` |
| 465 | Async function | `get_global_stats` |

## 6. Line-by-Line Source Map

| Source Line | Content |
|---|---|
| 1 | `"""Service for interview analytics and metrics tracking with skill-specific analysis."""` |
| 2 | `` |
| 3 | `from typing import List, Dict, Any, Optional` |
| 4 | `from datetime import datetime, timedelta` |
| 5 | `from collections import defaultdict` |
| 6 | `from sqlalchemy.ext.asyncio import AsyncSession` |
| 7 | `from sqlalchemy import select, func` |
| 8 | `` |
| 9 | `from src.models.interview import Interview` |
| 10 | `from src.models.user import User` |
| 11 | `` |
| 12 | `` |
| 13 | `class InterviewAnalytics:` |
| 14 | `    """Service for analyzing interview data and generating insights."""` |
| 15 | `` |
| 16 | `    async def get_user_analytics(` |
| 17 | `        self, user_id: int, db: AsyncSession` |
| 18 | `    ) -&gt; Dict[str, Any]:` |
| 19 | `        """` |
| 20 | `        Get analytics for a specific user.` |
| 21 | `` |
| 22 | `        Args:` |
| 23 | `            user_id: User ID` |
| 24 | `            db: Database session` |
| 25 | `` |
| 26 | `        Returns:` |
| 27 | `            Dictionary with user analytics` |
| 28 | `        """` |
| 29 | `        # Get all interviews for user` |
| 30 | `        result = await db.execute(` |
| 31 | `            select(Interview)` |
| 32 | `            .where(Interview.user_id == user_id)` |
| 33 | `            .order_by(Interview.created_at.desc())` |
| 34 | `        )` |
| 35 | `        interviews = result.scalars().all()` |
| 36 | `` |
| 37 | `        if not interviews:` |
| 38 | `            return {` |
| 39 | `                "total_interviews": 0,` |
| 40 | `                "completed_interviews": 0,` |
| 41 | `                "average_turn_count": 0,` |
| 42 | `                "average_quality": 0.0,` |
| 43 | `                "topics_covered": [],` |
| 44 | `                "improvement_trend": [],` |
| 45 | `            }` |
| 46 | `` |
| 47 | `        completed = [i for i in interviews if i.status == "completed"]` |
| 48 | `        total = len(interviews)` |
| 49 | `        completed_count = len(completed)` |
| 50 | `` |
| 51 | `        # Calculate average turn count` |
| 52 | `        turn_counts = [i.turn_count for i in completed if i.turn_count]` |
| 53 | `        avg_turn_count = sum(turn_counts) / len(turn_counts) if turn_counts else 0` |
| 54 | `` |
| 55 | `        # Calculate average quality from feedback` |
| 56 | `        quality_scores = []` |
| 57 | `        for interview in completed:` |
| 58 | `            if interview.feedback and isinstance(interview.feedback, dict):` |
| 59 | `                score = interview.feedback.get("overall_score")` |
| 60 | `                if score is not None:` |
| 61 | `                    quality_scores.append(score)` |
| 62 | `        avg_quality = sum(quality_scores) / len(quality_scores) if quality_scores else 0.0` |
| 63 | `` |
| 64 | `        # Collect all topics covered` |
| 65 | `        # Note: topics_covered in feedback is now extracted from resume_exploration` |
| 66 | `        # during feedback generation, but stored in feedback for backward compatibility` |
| 67 | `        all_topics = []` |
| 68 | `        for interview in completed:` |
| 69 | `            if interview.feedback and isinstance(interview.feedback, dict):` |
| 70 | `                topics = interview.feedback.get("topics_covered", [])` |
| 71 | `                all_topics.extend(topics)` |
| 72 | `        unique_topics = list(set(all_topics))` |
| 73 | `` |
| 74 | `        # Calculate improvement trend (last 5 interviews)` |
| 75 | `        recent_interviews = completed[:5]` |
| 76 | `        improvement_trend = []` |
| 77 | `        for interview in reversed(recent_interviews):` |
| 78 | `            if interview.feedback and isinstance(interview.feedback, dict):` |
| 79 | `                score = interview.feedback.get("overall_score")` |
| 80 | `                if score is not None:` |
| 81 | `                    improvement_trend.append({` |
| 82 | `                        "interview_id": interview.id,` |
| 83 | `                        "score": score,` |
| 84 | `                        "date": interview.completed_at.isoformat() if interview.completed_at else None,` |
| 85 | `                    })` |
| 86 | `` |
| 87 | `        # Code submission stats` |
| 88 | `        code_submissions_total = 0` |
| 89 | `        code_quality_scores = []` |
| 90 | `        for interview in completed:` |
| 91 | `            if interview.conversation_history:` |
| 92 | `                for msg in interview.conversation_history:` |
| 93 | `                    if msg.get("metadata", {}).get("type") == "code_review":` |
| 94 | `                        code_submissions_total += 1` |
| 95 | `                        quality = msg.get("metadata", {}).get("code_quality", {}).get("quality_score")` |
| 96 | `                        if quality is not None:` |
| 97 | `                            code_quality_scores.append(quality)` |
| 98 | `` |
| 99 | `        avg_code_quality = sum(code_quality_scores) / len(code_quality_scores) if code_quality_scores else 0.0` |
| 100 | `` |
| 101 | `        return {` |
| 102 | `            "total_interviews": total,` |
| 103 | `            "completed_interviews": completed_count,` |
| 104 | `            "in_progress_interviews": len([i for i in interviews if i.status == "in_progress"]),` |
| 105 | `            "average_turn_count": round(avg_turn_count, 1),` |
| 106 | `            "average_quality": round(avg_quality, 2),` |
| 107 | `            "average_code_quality": round(avg_code_quality, 2),` |
| 108 | `            "total_code_submissions": code_submissions_total,` |
| 109 | `            "topics_covered": unique_topics,` |
| 110 | `            "improvement_trend": improvement_trend,` |
| 111 | `            "recent_interviews": [` |
| 112 | `                {` |
| 113 | `                    "id": i.id,` |
| 114 | `                    "title": i.title,` |
| 115 | `                    "status": i.status,` |
| 116 | `                    "completed_at": i.completed_at.isoformat() if i.completed_at else None,` |
| 117 | `                    "quality_score": i.feedback.get("overall_score") if i.feedback and isinstance(i.feedback, dict) else None,` |
| 118 | `                }` |
| 119 | `                for i in completed[:5]` |
| 120 | `            ],` |
| 121 | `        }` |
| 122 | `` |
| 123 | `    async def get_skill_progression(` |
| 124 | `        self, user_id: int, db: AsyncSession` |
| 125 | `    ) -&gt; Dict[str, List[Dict[str, Any]]]:` |
| 126 | `        """` |
| 127 | `        Get skill scores over time for progression charts.` |
| 128 | `` |
| 129 | `        Args:` |
| 130 | `            user_id: User ID` |
| 131 | `            db: Database session` |
| 132 | `` |
| 133 | `        Returns:` |
| 134 | `            Dictionary with skill progression data:` |
| 135 | `            {` |
| 136 | `                "communication": [{interview_id, date, score}, ...],` |
| 137 | `                "technical": [...],` |
| 138 | `                "problem_solving": [...],` |
| 139 | `                "code_quality": [...]` |
| 140 | `            }` |
| 141 | `        """` |
| 142 | `        # Get all completed interviews for user` |
| 143 | `        result = await db.execute(` |
| 144 | `            select(Interview)` |
| 145 | `            .where(` |
| 146 | `                Interview.user_id == user_id,` |
| 147 | `                Interview.status == "completed"` |
| 148 | `            )` |
| 149 | `            .order_by(Interview.completed_at.asc())` |
| 150 | `        )` |
| 151 | `        interviews = result.scalars().all()` |
| 152 | `` |
| 153 | `        progression = {` |
| 154 | `            "communication": [],` |
| 155 | `            "technical": [],` |
| 156 | `            "problem_solving": [],` |
| 157 | `            "code_quality": [],` |
| 158 | `        }` |
| 159 | `` |
| 160 | `        for interview in interviews:` |
| 161 | `            if not interview.feedback or not isinstance(interview.feedback, dict):` |
| 162 | `                continue` |
| 163 | `` |
| 164 | `            date = interview.completed_at.isoformat() if interview.completed_at else interview.created_at.isoformat()` |
| 165 | `` |
| 166 | `            # Extract skill scores` |
| 167 | `            comm_score = interview.feedback.get("communication_score")` |
| 168 | `            tech_score = interview.feedback.get("technical_score")` |
| 169 | `            prob_score = interview.feedback.get("problem_solving_score")` |
| 170 | `            code_score = interview.feedback.get("code_quality_score")` |
| 171 | `` |
| 172 | `            if comm_score is not None:` |
| 173 | `                progression["communication"].append({` |
| 174 | `                    "interview_id": interview.id,` |
| 175 | `                    "interview_title": interview.title,` |
| 176 | `                    "date": date,` |
| 177 | `                    "score": round(comm_score, 2),` |
| 178 | `                })` |
| 179 | `` |
| 180 | `            if tech_score is not None:` |
| 181 | `                progression["technical"].append({` |
| 182 | `                    "interview_id": interview.id,` |
| 183 | `                    "interview_title": interview.title,` |
| 184 | `                    "date": date,` |
| 185 | `                    "score": round(tech_score, 2),` |
| 186 | `                })` |
| 187 | `` |
| 188 | `            if prob_score is not None:` |
| 189 | `                progression["problem_solving"].append({` |
| 190 | `                    "interview_id": interview.id,` |
| 191 | `                    "interview_title": interview.title,` |
| 192 | `                    "date": date,` |
| 193 | `                    "score": round(prob_score, 2),` |
| 194 | `                })` |
| 195 | `` |
| 196 | `            if code_score is not None:` |
| 197 | `                progression["code_quality"].append({` |
| 198 | `                    "interview_id": interview.id,` |
| 199 | `                    "interview_title": interview.title,` |
| 200 | `                    "date": date,` |
| 201 | `                    "score": round(code_score, 2),` |
| 202 | `                })` |
| 203 | `` |
| 204 | `        return progression` |
| 205 | `` |
| 206 | `    async def get_skill_averages(` |
| 207 | `        self, user_id: int, db: AsyncSession` |
| 208 | `    ) -&gt; Dict[str, float]:` |
| 209 | `        """` |
| 210 | `        Get average scores per skill across all completed interviews.` |
| 211 | `` |
| 212 | `        Args:` |
| 213 | `            user_id: User ID` |
| 214 | `            db: Database session` |
| 215 | `` |
| 216 | `        Returns:` |
| 217 | `            Dictionary with average scores per skill:` |
| 218 | `            {` |
| 219 | `                "communication": 0.85,` |
| 220 | `                "technical": 0.72,` |
| 221 | `                "problem_solving": 0.80,` |
| 222 | `                "code_quality": 0.68` |
| 223 | `            }` |
| 224 | `        """` |
| 225 | `        # Get all completed interviews` |
| 226 | `        result = await db.execute(` |
| 227 | `            select(Interview)` |
| 228 | `            .where(` |
| 229 | `                Interview.user_id == user_id,` |
| 230 | `                Interview.status == "completed"` |
| 231 | `            )` |
| 232 | `        )` |
| 233 | `        interviews = result.scalars().all()` |
| 234 | `` |
| 235 | `        skill_scores = {` |
| 236 | `            "communication": [],` |
| 237 | `            "technical": [],` |
| 238 | `            "problem_solving": [],` |
| 239 | `            "code_quality": [],` |
| 240 | `        }` |
| 241 | `` |
| 242 | `        for interview in interviews:` |
| 243 | `            if not interview.feedback or not isinstance(interview.feedback, dict):` |
| 244 | `                continue` |
| 245 | `` |
| 246 | `            comm_score = interview.feedback.get("communication_score")` |
| 247 | `            tech_score = interview.feedback.get("technical_score")` |
| 248 | `            prob_score = interview.feedback.get("problem_solving_score")` |
| 249 | `            code_score = interview.feedback.get("code_quality_score")` |
| 250 | `` |
| 251 | `            if comm_score is not None:` |
| 252 | `                skill_scores["communication"].append(comm_score)` |
| 253 | `            if tech_score is not None:` |
| 254 | `                skill_scores["technical"].append(tech_score)` |
| 255 | `            if prob_score is not None:` |
| 256 | `                skill_scores["problem_solving"].append(prob_score)` |
| 257 | `            if code_score is not None:` |
| 258 | `                skill_scores["code_quality"].append(code_score)` |
| 259 | `` |
| 260 | `        averages = {}` |
| 261 | `        for skill, scores in skill_scores.items():` |
| 262 | `            if scores:` |
| 263 | `                averages[skill] = round(sum(scores) / len(scores), 2)` |
| 264 | `            else:` |
| 265 | `                averages[skill] = 0.0` |
| 266 | `` |
| 267 | `        return averages` |
| 268 | `` |
| 269 | `    async def get_skill_comparison(` |
| 270 | `        self, interview_ids: List[int], db: AsyncSession` |
| 271 | `    ) -&gt; Dict[str, Dict[int, float]]:` |
| 272 | `        """` |
| 273 | `        Compare skills across multiple interviews.` |
| 274 | `` |
| 275 | `        Args:` |
| 276 | `            interview_ids: List of interview IDs to compare` |
| 277 | `            db: Database session` |
| 278 | `` |
| 279 | `        Returns:` |
| 280 | `            Dictionary with scores per skill per interview:` |
| 281 | `            {` |
| 282 | `                "communication": {interview_id: score, ...},` |
| 283 | `                "technical": {...},` |
| 284 | `                "problem_solving": {...},` |
| 285 | `                "code_quality": {...}` |
| 286 | `            }` |
| 287 | `        """` |
| 288 | `        if not interview_ids:` |
| 289 | `            return {` |
| 290 | `                "communication": {},` |
| 291 | `                "technical": {},` |
| 292 | `                "problem_solving": {},` |
| 293 | `                "code_quality": {},` |
| 294 | `            }` |
| 295 | `` |
| 296 | `        result = await db.execute(` |
| 297 | `            select(Interview).where(Interview.id.in_(interview_ids))` |
| 298 | `        )` |
| 299 | `        interviews = result.scalars().all()` |
| 300 | `` |
| 301 | `        comparison = {` |
| 302 | `            "communication": {},` |
| 303 | `            "technical": {},` |
| 304 | `            "problem_solving": {},` |
| 305 | `            "code_quality": {},` |
| 306 | `        }` |
| 307 | `` |
| 308 | `        for interview in interviews:` |
| 309 | `            if not interview.feedback or not isinstance(interview.feedback, dict):` |
| 310 | `                continue` |
| 311 | `` |
| 312 | `            comm_score = interview.feedback.get("communication_score")` |
| 313 | `            tech_score = interview.feedback.get("technical_score")` |
| 314 | `            prob_score = interview.feedback.get("problem_solving_score")` |
| 315 | `            code_score = interview.feedback.get("code_quality_score")` |
| 316 | `` |
| 317 | `            if comm_score is not None:` |
| 318 | `                comparison["communication"][interview.id] = round(comm_score, 2)` |
| 319 | `            if tech_score is not None:` |
| 320 | `                comparison["technical"][interview.id] = round(tech_score, 2)` |
| 321 | `            if prob_score is not None:` |
| 322 | `                comparison["problem_solving"][interview.id] = round(prob_score, 2)` |
| 323 | `            if code_score is not None:` |
| 324 | `                comparison["code_quality"][interview.id] = round(code_score, 2)` |
| 325 | `` |
| 326 | `        return comparison` |
| 327 | `` |
| 328 | `    async def get_skill_breakdown(` |
| 329 | `        self, interview_id: int, db: AsyncSession` |
| 330 | `    ) -&gt; Dict[str, Any]:` |
| 331 | `        """` |
| 332 | `        Get detailed skill breakdown for a specific interview.` |
| 333 | `` |
| 334 | `        Args:` |
| 335 | `            interview_id: Interview ID` |
| 336 | `            db: Database session` |
| 337 | `` |
| 338 | `        Returns:` |
| 339 | `            Dictionary with detailed skill breakdown:` |
| 340 | `            {` |
| 341 | `                "communication": {` |
| 342 | `                    "score": 0.85,` |
| 343 | `                    "strengths": [...],` |
| 344 | `                    "weaknesses": [...],` |
| 345 | `                    "recommendations": [...]` |
| 346 | `                },` |
| 347 | `                ...` |
| 348 | `            }` |
| 349 | `        """` |
| 350 | `        result = await db.execute(` |
| 351 | `            select(Interview).where(Interview.id == interview_id)` |
| 352 | `        )` |
| 353 | `        interview = result.scalar_one_or_none()` |
| 354 | `` |
| 355 | `        if not interview or not interview.feedback or not isinstance(interview.feedback, dict):` |
| 356 | `            # A missing evaluation is not the same as a zero score.` |
| 357 | `            return {` |
| 358 | `                "communication": {"score": None, "strengths": [], "weaknesses": [], "recommendations": []},` |
| 359 | `                "technical": {"score": None, "strengths": [], "weaknesses": [], "recommendations": []},` |
| 360 | `                "problem_solving": {"score": None, "strengths": [], "weaknesses": [], "recommendations": []},` |
| 361 | `                "code_quality": {"score": None, "strengths": [], "weaknesses": [], "recommendations": []},` |
| 362 | `            }` |
| 363 | `` |
| 364 | `        feedback = interview.feedback` |
| 365 | `` |
| 366 | `        # Extract skill breakdown if available (new format)` |
| 367 | `        skill_breakdown = feedback.get("skill_breakdown", {})` |
| 368 | `` |
| 369 | `        # Build breakdown dict with fallbacks to scores if breakdown not available` |
| 370 | `        breakdown = {}` |
| 371 | `` |
| 372 | `        for skill in ["communication", "technical", "problem_solving", "code_quality"]:` |
| 373 | `            skill_key = skill if skill != "problem_solving" else "problem_solving"` |
| 374 | `            score_key = f"{skill_key}_score" if skill != "problem_solving" else "problem_solving_score"` |
| 375 | `` |
| 376 | `            if skill in skill_breakdown and isinstance(skill_breakdown[skill], dict):` |
| 377 | `                # Use detailed breakdown if available` |
| 378 | `                score = skill_breakdown[skill].get("score")` |
| 379 | `                if score is None:` |
| 380 | `                    score = feedback.get(score_key)` |
| 381 | `                breakdown[skill] = {` |
| 382 | `                    "score": round(score, 2) if isinstance(score, (int, float)) else None,` |
| 383 | `                    "strengths": skill_breakdown[skill].get("strengths", []),` |
| 384 | `                    "weaknesses": skill_breakdown[skill].get("weaknesses", []),` |
| 385 | `                    "recommendations": skill_breakdown[skill].get("recommendations", []),` |
| 386 | `                }` |
| 387 | `            else:` |
| 388 | `                # Fallback to score only (backward compatibility)` |
| 389 | `                score = feedback.get(score_key)` |
| 390 | `                breakdown[skill] = {` |
| 391 | `                    "score": round(score, 2) if isinstance(score, (int, float)) else None,` |
| 392 | `                    "strengths": [],` |
| 393 | `                    "weaknesses": [],` |
| 394 | `                    "recommendations": [],` |
| 395 | `                }` |
| 396 | `` |
| 397 | `        return breakdown` |
| 398 | `` |
| 399 | `    async def get_interview_insights(` |
| 400 | `        self, interview_id: int, db: AsyncSession` |
| 401 | `    ) -&gt; Dict[str, Any]:` |
| 402 | `        """` |
| 403 | `        Get detailed insights for a specific interview.` |
| 404 | `` |
| 405 | `        Args:` |
| 406 | `            interview_id: Interview ID` |
| 407 | `            db: Database session` |
| 408 | `` |
| 409 | `        Returns:` |
| 410 | `            Dictionary with interview insights` |
| 411 | `        """` |
| 412 | `        result = await db.execute(` |
| 413 | `            select(Interview).where(Interview.id == interview_id)` |
| 414 | `        )` |
| 415 | `        interview = result.scalar_one_or_none()` |
| 416 | `` |
| 417 | `        if not interview:` |
| 418 | `            return {}` |
| 419 | `` |
| 420 | `        insights = {` |
| 421 | `            "interview_id": interview.id,` |
| 422 | `            "title": interview.title,` |
| 423 | `            "status": interview.status,` |
| 424 | `            "turn_count": interview.turn_count,` |
| 425 | `            "duration_minutes": None,` |
| 426 | `            "topics_covered": [],` |
| 427 | `            "code_submissions": 0,` |
| 428 | `            "average_code_quality": 0.0,` |
| 429 | `            "conversation_quality": {},` |
| 430 | `        }` |
| 431 | `` |
| 432 | `        # Calculate duration` |
| 433 | `        if interview.started_at and interview.completed_at:` |
| 434 | `            duration = interview.completed_at - interview.started_at` |
| 435 | `            insights["duration_minutes"] = round(duration.total_seconds() / 60, 1)` |
| 436 | `` |
| 437 | `        # Extract topics` |
| 438 | `        # Note: topics_covered in feedback is now extracted from resume_exploration` |
| 439 | `        # during feedback generation, but stored in feedback for backward compatibility` |
| 440 | `        if interview.feedback and isinstance(interview.feedback, dict):` |
| 441 | `            insights["topics_covered"] = interview.feedback.get("topics_covered", [])` |
| 442 | `            insights["conversation_quality"] = {` |
| 443 | `                "overall_score": interview.feedback.get("overall_score"),` |
| 444 | `                "communication_score": interview.feedback.get("communication_score"),` |
| 445 | `                "technical_score": interview.feedback.get("technical_score"),` |
| 446 | `                "problem_solving_score": interview.feedback.get("problem_solving_score"),` |
| 447 | `                "code_quality_score": interview.feedback.get("code_quality_score"),` |
| 448 | `            }` |
| 449 | `` |
| 450 | `        # Code submission analysis` |
| 451 | `        code_qualities = []` |
| 452 | `        if interview.conversation_history:` |
| 453 | `            for msg in interview.conversation_history:` |
| 454 | `                if msg.get("metadata", {}).get("type") == "code_review":` |
| 455 | `                    insights["code_submissions"] += 1` |
| 456 | `                    quality = msg.get("metadata", {}).get("code_quality", {}).get("quality_score")` |
| 457 | `                    if quality is not None:` |
| 458 | `                        code_qualities.append(quality)` |
| 459 | `` |
| 460 | `        if code_qualities:` |
| 461 | `            insights["average_code_quality"] = round(sum(code_qualities) / len(code_qualities), 2)` |
| 462 | `` |
| 463 | `        return insights` |
| 464 | `` |
| 465 | `    async def get_global_stats(self, db: AsyncSession) -&gt; Dict[str, Any]:` |
| 466 | `        """` |
| 467 | `        Get global statistics across all interviews.` |
| 468 | `` |
| 469 | `        Args:` |
| 470 | `            db: Database session` |
| 471 | `` |
| 472 | `        Returns:` |
| 473 | `            Dictionary with global statistics` |
| 474 | `        """` |
| 475 | `        # Total interviews` |
| 476 | `        total_result = await db.execute(select(func.count(Interview.id)))` |
| 477 | `        total_interviews = total_result.scalar() or 0` |
| 478 | `` |
| 479 | `        # Completed interviews` |
| 480 | `        completed_result = await db.execute(` |
| 481 | `            select(func.count(Interview.id)).where(Interview.status == "completed")` |
| 482 | `        )` |
| 483 | `        completed_interviews = completed_result.scalar() or 0` |
| 484 | `` |
| 485 | `        # Unique users` |
| 486 | `        users_result = await db.execute(select(func.count(func.distinct(Interview.user_id))))` |
| 487 | `        unique_users = users_result.scalar() or 0` |
| 488 | `` |
| 489 | `        # Average turn count` |
| 490 | `        avg_turns_result = await db.execute(` |
| 491 | `            select(func.avg(Interview.turn_count)).where(Interview.status == "completed")` |
| 492 | `        )` |
| 493 | `        avg_turns = avg_turns_result.scalar() or 0` |
| 494 | `` |
| 495 | `        return {` |
| 496 | `            "total_interviews": total_interviews,` |
| 497 | `            "completed_interviews": completed_interviews,` |
| 498 | `            "in_progress_interviews": total_interviews - completed_interviews,` |
| 499 | `            "unique_users": unique_users,` |
| 500 | `            "average_turn_count": round(avg_turns, 1) if avg_turns else 0,` |
| 501 | `            "completion_rate": round(completed_interviews / total_interviews * 100, 1) if total_interviews &gt; 0 else 0,` |
| 502 | `        }` |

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
