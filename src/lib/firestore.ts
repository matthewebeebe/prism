import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  writeBatch,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import { getFirebaseDb } from "./firebase";
import { generateInviteCode } from "@/utils/inviteCode";
import type { Project, Idea, Criterion, Score } from "@/types";

// ─── Projects ────────────────────────────────────────────────

export async function createProject(
  name: string,
  description: string | null,
  ownerId: string
): Promise<string> {
  const db = getFirebaseDb();
  const projectRef = doc(collection(db, "projects"));
  const inviteCode = generateInviteCode();

  await setDoc(projectRef, {
    name,
    description,
    ownerId,
    memberIds: [ownerId],
    inviteCode,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const userRef = doc(db, "users", ownerId);
  await updateDoc(userRef, {
    projectIds: arrayUnion(projectRef.id),
  });

  return projectRef.id;
}

export async function getProject(projectId: string): Promise<Project | null> {
  const db = getFirebaseDb();
  const snap = await getDoc(doc(db, "projects", projectId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Project;
}

export async function getUserProjects(userId: string): Promise<Project[]> {
  const db = getFirebaseDb();
  const q = query(
    collection(db, "projects"),
    where("memberIds", "array-contains", userId)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Project);
}

export async function updateProject(
  projectId: string,
  data: Partial<Pick<Project, "name" | "description">>
): Promise<void> {
  const db = getFirebaseDb();
  await updateDoc(doc(db, "projects", projectId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProject(
  projectId: string,
  memberIds: string[]
): Promise<void> {
  const db = getFirebaseDb();
  const batch = writeBatch(db);

  for (const uid of memberIds) {
    batch.update(doc(db, "users", uid), {
      projectIds: arrayRemove(projectId),
    });
  }

  batch.delete(doc(db, "projects", projectId));
  await batch.commit();
}

export async function joinProject(
  inviteCode: string,
  userId: string
): Promise<string | null> {
  const db = getFirebaseDb();
  const q = query(
    collection(db, "projects"),
    where("inviteCode", "==", inviteCode)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;

  const projectDoc = snap.docs[0];
  const projectId = projectDoc.id;
  const data = projectDoc.data();

  if (data.memberIds?.includes(userId)) {
    return projectId;
  }

  const batch = writeBatch(db);
  batch.update(doc(db, "projects", projectId), {
    memberIds: arrayUnion(userId),
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, "users", userId), {
    projectIds: arrayUnion(projectId),
  });
  await batch.commit();

  return projectId;
}

// ─── Ideas ───────────────────────────────────────────────────

export async function getIdeas(projectId: string): Promise<Idea[]> {
  const db = getFirebaseDb();
  const snap = await getDocs(
    collection(db, "projects", projectId, "ideas")
  );
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }) as Idea)
    .sort((a, b) => a.order - b.order);
}

export async function createIdea(
  projectId: string,
  data: { title: string; description?: string | null; tags?: string[]; createdBy: string; order: number }
): Promise<string> {
  const db = getFirebaseDb();
  const ref = doc(collection(db, "projects", projectId, "ideas"));
  await setDoc(ref, {
    title: data.title,
    description: data.description ?? null,
    tags: data.tags ?? [],
    createdBy: data.createdBy,
    order: data.order,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateIdea(
  projectId: string,
  ideaId: string,
  data: Partial<Pick<Idea, "title" | "description" | "tags" | "order">>
): Promise<void> {
  const db = getFirebaseDb();
  await updateDoc(doc(db, "projects", projectId, "ideas", ideaId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteIdea(
  projectId: string,
  ideaId: string
): Promise<void> {
  const db = getFirebaseDb();
  await deleteDoc(doc(db, "projects", projectId, "ideas", ideaId));
}

export async function reorderIdeas(
  projectId: string,
  ideaIds: string[]
): Promise<void> {
  const db = getFirebaseDb();
  const batch = writeBatch(db);
  ideaIds.forEach((id, index) => {
    batch.update(doc(db, "projects", projectId, "ideas", id), {
      order: index,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
}

export async function createIdeasBatch(
  projectId: string,
  items: { title: string; createdBy: string; order: number }[]
): Promise<void> {
  const db = getFirebaseDb();
  const batch = writeBatch(db);
  for (const item of items) {
    const ref = doc(collection(db, "projects", projectId, "ideas"));
    batch.set(ref, {
      title: item.title,
      description: null,
      tags: [],
      createdBy: item.createdBy,
      order: item.order,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  await batch.commit();
}

// ─── Criteria ────────────────────────────────────────────────

export async function getCriteria(projectId: string): Promise<Criterion[]> {
  const db = getFirebaseDb();
  const snap = await getDocs(
    collection(db, "projects", projectId, "criteria")
  );
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }) as Criterion)
    .sort((a, b) => a.order - b.order);
}

export async function createCriterion(
  projectId: string,
  data: {
    title: string;
    description?: string | null;
    createdBy: string;
    order: number;
  }
): Promise<string> {
  const db = getFirebaseDb();
  const ref = doc(collection(db, "projects", projectId, "criteria"));
  await setDoc(ref, {
    title: data.title,
    description: data.description ?? null,
    weight: 1.0,
    createdBy: data.createdBy,
    order: data.order,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateCriterion(
  projectId: string,
  criterionId: string,
  data: Partial<Pick<Criterion, "title" | "description" | "weight" | "order">>
): Promise<void> {
  const db = getFirebaseDb();
  await updateDoc(
    doc(db, "projects", projectId, "criteria", criterionId),
    { ...data, updatedAt: serverTimestamp() }
  );
}

export async function deleteCriterion(
  projectId: string,
  criterionId: string
): Promise<void> {
  const db = getFirebaseDb();
  await deleteDoc(
    doc(db, "projects", projectId, "criteria", criterionId)
  );
}

export async function reorderCriteria(
  projectId: string,
  criterionIds: string[]
): Promise<void> {
  const db = getFirebaseDb();
  const batch = writeBatch(db);
  criterionIds.forEach((id, index) => {
    batch.update(doc(db, "projects", projectId, "criteria", id), {
      order: index,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
}

export async function createCriteriaBatch(
  projectId: string,
  items: { title: string; createdBy: string; order: number }[]
): Promise<void> {
  const db = getFirebaseDb();
  const batch = writeBatch(db);
  for (const item of items) {
    const ref = doc(collection(db, "projects", projectId, "criteria"));
    batch.set(ref, {
      title: item.title,
      description: null,
      weight: 1.0,
      createdBy: item.createdBy,
      order: item.order,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  await batch.commit();
}

// ─── Scores ──────────────────────────────────────────────────

export async function getScores(projectId: string): Promise<Score[]> {
  const db = getFirebaseDb();
  const snap = await getDocs(
    collection(db, "projects", projectId, "scores")
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Score);
}

export async function getUserScores(
  projectId: string,
  userId: string
): Promise<Score[]> {
  const db = getFirebaseDb();
  const q = query(
    collection(db, "projects", projectId, "scores"),
    where("userId", "==", userId)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Score);
}

export async function setScore(
  projectId: string,
  userId: string,
  ideaId: string,
  criterionId: string,
  value: number
): Promise<void> {
  const db = getFirebaseDb();
  const scoreDocId = `${userId}_${ideaId}_${criterionId}`;
  await setDoc(doc(db, "projects", projectId, "scores", scoreDocId), {
    ideaId,
    criterionId,
    userId,
    value,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteScore(
  projectId: string,
  scoreId: string
): Promise<void> {
  const db = getFirebaseDb();
  await deleteDoc(doc(db, "projects", projectId, "scores", scoreId));
}

// ─── Members ─────────────────────────────────────────────────

export async function getProjectMembers(
  memberIds: string[]
): Promise<{ uid: string; displayName: string; email: string }[]> {
  const db = getFirebaseDb();
  const members = await Promise.all(
    memberIds.map(async (uid) => {
      const snap = await getDoc(doc(db, "users", uid));
      if (!snap.exists()) return null;
      const data = snap.data();
      return { uid, displayName: data.displayName, email: data.email };
    })
  );
  return members.filter(Boolean) as { uid: string; displayName: string; email: string }[];
}
