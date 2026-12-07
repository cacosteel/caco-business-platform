import { useState } from "react";
import { Alert, Button, Group, Modal, Stack, Text, Textarea } from "@mantine/core";
import toast from "react-hot-toast";
import { supabase } from "../lib/supabase";
import { requestDeletion } from "../services/deletionRequestService";

type Props = {
  entity: "company" | "contact";
  target: { id: string; name: string };
  isAdmin: boolean;
  onClose: () => void;
  onDeleted: () => Promise<void>;
};

export default function RecordDeletionDialog({ entity, target, isAdmin, onClose, onDeleted }: Props) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const action = isAdmin ? "Delete" : "Request deletion";

  async function submit() {
    setError("");
    setBusy(true);
    try {
      if (isAdmin) {
        const { error: deleteError } = await supabase.rpc("admin_delete_crm_record", {
          record_type: entity,
          record_id: target.id,
        });
        if (deleteError) throw deleteError;
      } else {
        await requestDeletion(entity, target.id, reason);
      }
    } catch (cause) {
      setError(cause && typeof cause === "object" && "message" in cause
        ? String(cause.message)
        : "The action could not be completed.");
      setBusy(false);
      return;
    }

    onClose();
    toast.success(isAdmin ? "Record deleted." : "Deletion request submitted for admin approval.");
    if (isAdmin) {
      try {
        await onDeleted();
      } catch {
        toast.error("The record was deleted. Reload the page to refresh the list.");
      }
    }
  }

  return (
    <Modal opened onClose={onClose} title={action} closeOnEscape={!busy} closeOnClickOutside={!busy} withCloseButton={!busy}>
      <Stack>
        <Text size="sm">{isAdmin ? "Delete" : "Request deletion of"} {target.name}?</Text>
        {!isAdmin && <Textarea label="Reason" required value={reason} disabled={busy}
          onChange={(event) => setReason(event.currentTarget.value)} />}
        {error && <Alert color="red" role="alert">{error}</Alert>}
        <Group justify="flex-end">
          <Button variant="default" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button color="red" loading={busy} disabled={!isAdmin && !reason.trim()} onClick={() => void submit()}>
            {action}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
