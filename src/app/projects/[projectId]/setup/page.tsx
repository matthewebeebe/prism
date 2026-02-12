"use client";

import { useParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useIdeas } from "@/hooks/useIdeas";
import { useCriteria } from "@/hooks/useCriteria";
import { IdeaList } from "@/components/setup/IdeaList";
import { CriterionList } from "@/components/setup/CriterionList";
import { Spinner } from "@/components/ui/Spinner";

export default function SetupPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const { user } = useAuth();
  const { ideas, loading: ideasLoading, addIdea, bulkAddIdeas, editIdea, removeIdea } = useIdeas(projectId);
  const { criteria, loading: criteriaLoading, addCriterion, bulkAddCriteria, editCriterion, removeCriterion } = useCriteria(projectId);

  if (ideasLoading || criteriaLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <IdeaList
        ideas={ideas}
        onAdd={async (title, desc) => {
          if (user) await addIdea(title, desc, user.uid);
        }}
        onBulkAdd={async (titles) => {
          if (user) await bulkAddIdeas(titles, user.uid);
        }}
        onEdit={async (id, title, desc) => {
          await editIdea(id, { title, description: desc });
        }}
        onRemove={removeIdea}
      />
      <CriterionList
        criteria={criteria}
        onAdd={async (title, desc) => {
          if (user) await addCriterion(title, desc, user.uid);
        }}
        onBulkAdd={async (titles) => {
          if (user) await bulkAddCriteria(titles, user.uid);
        }}
        onEdit={async (id, title, desc) => {
          await editCriterion(id, { title, description: desc });
        }}
        onRemove={removeCriterion}
      />
    </div>
  );
}
