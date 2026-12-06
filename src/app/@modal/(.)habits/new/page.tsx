import { Modal } from "@/components/ui/Modal";
import { HabitForm } from "@/components/habits/HabitForm";

/** Opens "New habit" as a modal (desktop) / sheet (mobile) over the current page. */
export default function NewHabitModal() {
  return (
    <Modal label="New habit">
      <HabitForm inModal />
    </Modal>
  );
}
