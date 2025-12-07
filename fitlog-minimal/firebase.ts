import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  onSnapshot, 
  updateDoc, 
  arrayUnion, 
  increment,
  collection,
  query,
  orderBy,
  getDocs,
  getDoc,
  Firestore
} from "firebase/firestore";
import { getAuth, signInAnonymously, Auth, onAuthStateChanged } from "firebase/auth";
import { DailyLog, ExerciseEntry, MealEntry } from "./types";

// --- Configuration ---

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "AIzaSyDummyKey",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "dummy.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "dummy-project",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "dummy.appspot.com",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "00000000000",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:0000000000:web:0000000000"
};

// Check if we are using a dummy key
const IS_MOCK_MODE = firebaseConfig.apiKey.includes("Dummy") || !process.env.REACT_APP_FIREBASE_API_KEY;

let auth: Auth | null = null;
let db: Firestore | null = null;

if (!IS_MOCK_MODE) {
  try {
    const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (e) {
    console.error("Firebase init failed, falling back to mock.", e);
  }
}

const APP_ID = "fitlog-minimal";

// --- Mock Service (LocalStorage) ---

const MOCK_STORAGE_KEY = "fitlog_minimal_data";
const MOCK_USER_ID = "offline_user";

// Simple event emitter for mock data updates
const mockListeners: Record<string, ((data: DailyLog | null) => void)[]> = {};

const getMockData = (): Record<string, DailyLog> => {
  try {
    const str = localStorage.getItem(MOCK_STORAGE_KEY);
    return str ? JSON.parse(str) : {};
  } catch (e) {
    return {};
  }
};

const saveMockData = (data: Record<string, DailyLog>) => {
  localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(data));
};

const notifyMockListeners = (dateStr: string, data: DailyLog) => {
  if (mockListeners[dateStr]) {
    mockListeners[dateStr].forEach(cb => cb(data));
  }
};

// --- Auth Operations ---

export const subscribeToAuth = (callback: (user: { uid: string } | null) => void) => {
  if (IS_MOCK_MODE || !auth) {
    // Simulate auth check delay
    setTimeout(() => callback({ uid: MOCK_USER_ID }), 500);
    return () => {};
  }
  return onAuthStateChanged(auth, (user) => {
    callback(user);
  });
};

export const signInUser = async () => {
  if (IS_MOCK_MODE || !auth) {
    return { uid: MOCK_USER_ID };
  }
  try {
    const userCred = await signInAnonymously(auth);
    return userCred.user;
  } catch (error) {
    console.error("Auth Error", error);
    // Fallback if real auth fails even if config looked ok
    return { uid: MOCK_USER_ID };
  }
};

// --- Data Operations ---

export const subscribeToDailyLog = (
  userId: string, 
  dateStr: string, 
  onData: (log: DailyLog) => void
) => {
  const defaultLog: DailyLog = {
    date: dateStr,
    exercises: [],
    meals: [],
    totalCalories: 0,
    totalProtein: 0,
    targetCalories: 2000
  };

  if (IS_MOCK_MODE || !db) {
    // Initial read
    const allData = getMockData();
    const currentLog = allData[dateStr] || defaultLog;
    // Ensure totalProtein exists for legacy data
    if (currentLog.totalProtein === undefined) currentLog.totalProtein = 0;
    
    onData(currentLog);

    // Subscribe
    if (!mockListeners[dateStr]) mockListeners[dateStr] = [];
    mockListeners[dateStr].push(onData);

    return () => {
      mockListeners[dateStr] = mockListeners[dateStr].filter(cb => cb !== onData);
    };
  }

  // Real Firestore
  const logRef = doc(db, "artifacts", APP_ID, "users", userId, "daily_logs", dateStr);
  return onSnapshot(logRef, (docSnap) => {
    if (docSnap.exists()) {
      const data = docSnap.data() as DailyLog;
      // Ensure totalProtein exists for legacy data
      if (data.totalProtein === undefined) data.totalProtein = 0;
      onData(data);
    } else {
      onData(defaultLog);
    }
  }, (err) => {
    console.error("Firestore Error:", err);
    // On error (e.g. permission), return default to keep app running
    onData(defaultLog);
  });
};

export const getHistoryLogs = async (userId: string): Promise<DailyLog[]> => {
  if (IS_MOCK_MODE || !db) {
    const allData = getMockData();
    const logs = Object.values(allData).sort((a, b) => b.date.localeCompare(a.date));
    return logs;
  }

  const q = query(
    collection(db, "artifacts", APP_ID, "users", userId, "daily_logs"),
    orderBy("date", "desc")
  );
  
  try {
    const querySnapshot = await getDocs(q);
    const logs: DailyLog[] = [];
    querySnapshot.forEach((doc) => {
      logs.push(doc.data() as DailyLog);
    });
    return logs;
  } catch (e) {
    console.error("Fetch history error", e);
    return [];
  }
};

// Generic function to save the full list of exercises (handles nested sets)
export const saveExercises = async (userId: string, dateStr: string, exercises: ExerciseEntry[]) => {
  if (IS_MOCK_MODE || !db) {
    const allData = getMockData();
    const log = allData[dateStr] || {
      date: dateStr,
      exercises: [],
      meals: [],
      totalCalories: 0,
      totalProtein: 0,
      targetCalories: 2000
    };
    
    log.exercises = exercises;
    allData[dateStr] = log;
    saveMockData(allData);
    notifyMockListeners(dateStr, log);
    return;
  }

  const logRef = doc(db, "artifacts", APP_ID, "users", userId, "daily_logs", dateStr);
  
  // Ensure document exists
  await setDoc(logRef, { date: dateStr }, { merge: true });
  await updateDoc(logRef, {
    exercises: exercises
  });
};

export const addMeal = async (userId: string, dateStr: string, meal: MealEntry) => {
  if (IS_MOCK_MODE || !db) {
    const allData = getMockData();
    const log = allData[dateStr] || {
      date: dateStr,
      exercises: [],
      meals: [],
      totalCalories: 0,
      totalProtein: 0,
      targetCalories: 2000
    };

    if (!log.meals) log.meals = [];
    
    log.meals.push(meal);
    log.totalCalories = (log.totalCalories || 0) + meal.calories;
    log.totalProtein = (log.totalProtein || 0) + (meal.protein || 0);
    
    allData[dateStr] = log;
    saveMockData(allData);
    notifyMockListeners(dateStr, log);
    return;
  }

  const logRef = doc(db, "artifacts", APP_ID, "users", userId, "daily_logs", dateStr);
  
  // Ensure document exists
  await setDoc(logRef, { date: dateStr }, { merge: true });
  await updateDoc(logRef, {
    meals: arrayUnion(meal),
    totalCalories: increment(meal.calories),
    totalProtein: increment(meal.protein || 0)
  });
};

export const deleteMeal = async (userId: string, dateStr: string, meal: MealEntry) => {
  const { id: mealId, calories, protein } = meal;
  
  if (IS_MOCK_MODE || !db) {
    const allData = getMockData();
    const log = allData[dateStr];
    if (log && log.meals) {
      log.meals = log.meals.filter(m => m.id !== mealId);
      log.totalCalories = Math.max(0, (log.totalCalories || 0) - calories);
      log.totalProtein = Math.max(0, (log.totalProtein || 0) - (protein || 0));
      allData[dateStr] = log;
      saveMockData(allData);
      notifyMockListeners(dateStr, log);
    }
    return;
  }

  const logRef = doc(db, "artifacts", APP_ID, "users", userId, "daily_logs", dateStr);
  const docSnap = await getDoc(logRef);
  if (docSnap.exists()) {
    const data = docSnap.data() as DailyLog;
    const updatedMeals = (data.meals || []).filter(m => m.id !== mealId);
    await updateDoc(logRef, { 
      meals: updatedMeals,
      totalCalories: increment(-calories),
      totalProtein: increment(-(protein || 0))
    });
  }
};

export const updateCalorieTarget = async (userId: string, dateStr: string, targetCalories: number) => {
  if (IS_MOCK_MODE || !db) {
    const allData = getMockData();
    const log = allData[dateStr] || {
      date: dateStr,
      exercises: [],
      meals: [],
      totalCalories: 0,
      totalProtein: 0,
      targetCalories: 2000
    };

    log.targetCalories = targetCalories;
    allData[dateStr] = log;
    saveMockData(allData);
    notifyMockListeners(dateStr, log);
    return;
  }

  const logRef = doc(db, "artifacts", APP_ID, "users", userId, "daily_logs", dateStr);
  await setDoc(logRef, { date: dateStr }, { merge: true });
  await updateDoc(logRef, {
    targetCalories: targetCalories
  });
};