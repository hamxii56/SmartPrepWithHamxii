// src/utils/firestore.js
// All Firestore reads/writes for user activity + quiz history live here.
// Every export is wrapped in try/catch — a Firestore hiccup should degrade
// gracefully (silently skip tracking) instead of crashing the UI.
//
// NOTE: This file avoids "?." and "??" syntax entirely (using && / ||
// instead) because some copy-paste paths mangle those operators.

import {
    doc,
    getDoc,
    setDoc,
    updateDoc,
    increment,
    onSnapshot,
    collection,
    addDoc,
    query,
    orderBy,
    limit,
    serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";

function userStatsRef(uid) {
    return doc(db, "users", uid);
}

function activitiesRef(uid) {
    return collection(db, "users", uid, "activities");
}

function quizzesRef(uid) {
    return collection(db, "users", uid, "quizzes");
}

function quizDocRef(uid, quizId) {
    return doc(db, "users", uid, "quizzes", quizId);
}

/** Makes sure users/{uid} exists with zeroed stats (call once after login/signup). */
export async function ensureUserStatsDoc(uid) {
    try {
        await setDoc(
            userStatsRef(uid), {
                totalQuizzes: increment(0),
                totalMCQs: increment(0),
                topicsExplained: increment(0),
                totalQuestions: increment(0),
            }, { merge: true }
        );
    } catch (e) {
        console.warn("ensureUserStatsDoc failed:", e && e.message);
    }
}

/**
 * Saves a freshly generated quiz (full MCQ list) to Firestore so the user
 * can come back and review or retake it later. Also bumps the dashboard
 * counters and logs an activity entry.
 * Returns the new quiz's document id (or null if saving failed).
 */
export async function saveQuizAndLog(uid, topic, mcqs) {
    try {
        var quizDoc = await addDoc(quizzesRef(uid), {
            topic: topic,
            mcqs: mcqs,
            mcqCount: mcqs.length,
            createdAt: serverTimestamp(),
        });

        await setDoc(
            userStatsRef(uid), {
                totalQuizzes: increment(1),
                totalMCQs: increment(mcqs.length || 0),
            }, { merge: true }
        );

        await addDoc(activitiesRef(uid), {
            type: "quiz",
            label: "Quiz on " + topic,
            quizId: quizDoc.id,
            createdAt: serverTimestamp(),
        });

        return quizDoc.id;
    } catch (e) {
        console.warn("saveQuizAndLog failed:", e && e.message);
        return null;
    }
}

/** Fetches one saved quiz by id. Returns null if not found or on error. */
export async function getSavedQuiz(uid, quizId) {
    try {
        var snap = await getDoc(quizDocRef(uid, quizId));
        if (!snap.exists()) return null;
        var data = snap.data();
        return {
            id: snap.id,
            topic: data.topic,
            mcqs: data.mcqs || [],
            createdAt: data.createdAt,
        };
    } catch (e) {
        console.warn("getSavedQuiz failed:", e && e.message);
        return null;
    }
}

/**
 * Real-time subscription to the user's saved quiz list (most recent first).
 * callback receives an array of { id, topic, mcqCount, createdAt }.
 */
export function subscribeToQuizHistory(uid, callback) {
    try {
        var q = query(quizzesRef(uid), orderBy("createdAt", "desc"), limit(50));
        return onSnapshot(
            q,
            function(snap) {
                var items = snap.docs.map(function(d) {
                    var data = d.data();
                    return {
                        id: d.id,
                        topic: data.topic,
                        mcqCount: data.mcqCount || (data.mcqs ? data.mcqs.length : 0),
                        createdAt: data.createdAt,
                    };
                });
                callback(items);
            },
            function(err) {
                console.warn("subscribeToQuizHistory error:", err && err.message);
                callback([]);
            }
        );
    } catch (e) {
        console.warn("subscribeToQuizHistory failed:", e && e.message);
        callback([]);
        return function() {};
    }
}

/** Call when the user clicks "Explain this MCQ": logs it as an explained MCQ. */
export async function logMCQExplainActivity(uid, questionShort) {
    try {
        await addDoc(activitiesRef(uid), {
            type: "explain-mcq",
            label: "Explained MCQ: " + questionShort,
            createdAt: serverTimestamp(),
        });
    } catch (e) {
        console.warn("logMCQExplainActivity failed:", e && e.message);
    }
}

/** Call after "Explain Any Topic" succeeds: bumps topicsExplained counter. */
export async function logTopicExplainActivity(uid, topic) {
    try {
        await setDoc(
            userStatsRef(uid), { topicsExplained: increment(1) }, { merge: true }
        );
        await addDoc(activitiesRef(uid), {
            type: "explain-topic",
            label: "Explained: " + topic,
            createdAt: serverTimestamp(),
        });
    } catch (e) {
        console.warn("logTopicExplainActivity failed:", e && e.message);
    }
}

/**
 * Call after "Ask Anything" gets an answer: bumps totalQuestions counter and
 * logs an activity entry. `questionShort` should already be truncated by
 * the caller (e.g. first 60 chars).
 */
export async function logQuestionActivity(uid, questionShort, hadImage) {
    try {
        await setDoc(
            userStatsRef(uid), { totalQuestions: increment(1) }, { merge: true }
        );
        await addDoc(activitiesRef(uid), {
            type: "ask",
            label: (hadImage ? "Asked (with photo): " : "Asked: ") + questionShort,
            createdAt: serverTimestamp(),
        });
    } catch (e) {
        console.warn("logQuestionActivity failed:", e && e.message);
    }
}

/**
 * Real-time subscription to the user's aggregate stats.
 * callback receives { totalQuizzes, totalMCQs, topicsExplained, totalQuestions }.
 * Returns an unsubscribe function; always safe to call even if Firestore fails.
 */
export function subscribeToStats(uid, callback) {
    try {
        return onSnapshot(
            userStatsRef(uid),
            function(snap) {
                var data = snap.data() || {};
                callback({
                    totalQuizzes: data.totalQuizzes || 0,
                    totalMCQs: data.totalMCQs || 0,
                    topicsExplained: data.topicsExplained || 0,
                    totalQuestions: data.totalQuestions || 0,
                });
            },
            function(err) {
                console.warn("subscribeToStats error:", err && err.message);
                callback({ totalQuizzes: 0, totalMCQs: 0, topicsExplained: 0, totalQuestions: 0 });
            }
        );
    } catch (e) {
        console.warn("subscribeToStats failed:", e && e.message);
        callback({ totalQuizzes: 0, totalMCQs: 0, topicsExplained: 0, totalQuestions: 0 });
        return function() {};
    }
}

/** Real-time subscription to the last 5 activities. callback receives an array. */
export function subscribeToActivities(uid, callback) {
    try {
        var q = query(activitiesRef(uid), orderBy("createdAt", "desc"), limit(5));
        return onSnapshot(
            q,
            function(snap) {
                var items = snap.docs.map(function(d) {
                    var data = d.data();
                    data.id = d.id;
                    return data;
                });
                callback(items);
            },
            function(err) {
                console.warn("subscribeToActivities error:", err && err.message);
                callback([]);
            }
        );
    } catch (e) {
        console.warn("subscribeToActivities failed:", e && e.message);
        callback([]);
        return function() {};
    }
}