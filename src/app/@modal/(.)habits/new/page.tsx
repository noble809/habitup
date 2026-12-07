import { Modal } from "@/components/ui/Modal";
import { HabitForm } from "@/components/habits/HabitForm";
import { t } from "@/lib/i18n";

/** Opens "New habit" as a modal (desktop) / sheet (mobile) over the current page. */
export default function NewHabitModal() {
  return (
    <Modal label={t.common.newHabitTitle}>
      <HabitForm inModal />
    </Modal>
  );
}
