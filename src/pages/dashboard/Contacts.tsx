import { useMemo, useState } from "react";
import { Button, Group, Text, Title } from "@mantine/core";
import { useSearchParams } from "react-router-dom";
import { useContacts } from "../../hooks/useContacts";
import { useAuth } from "../../contexts/AuthContext";
import RecordDeletionDialog from "../../components/RecordDeletionDialog";
import ContactForm from "../../components/contacts/ContactForm";
import ContactTable from "../../components/contacts/ContactTable";
import type { contact } from "../../types/contact";

export default function Contacts() {
  const { contacts, loading, refresh } = useContacts();
  const [searchParams, setSearchParams] = useSearchParams();
  const [opened, setOpened] = useState(false);
  const [selected, setSelected] = useState<contact>();
  const companyId = searchParams.get("companyId");
  const displayedContacts = useMemo(() => companyId ? contacts.filter((contact) => contact.company_id === companyId) : contacts, [companyId, contacts]);
  const close = () => { setOpened(false); setSelected(undefined); };
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";
  const [deletionTarget, setDeletionTarget] = useState<{ id: string; name: string }>();

  if (loading) return <p>Loading...</p>;
  return <>
    <Group justify="space-between" mb="md"><div><Title order={1}>{companyId ? "Company contacts" : "Contacts"}</Title>{companyId && <Text c="dimmed">Showing contacts registered for the selected company.</Text>}</div><Group><Button onClick={() => setOpened(true)}>Add contact</Button>{companyId && <Button variant="default" onClick={() => setSearchParams({})}>Show all contacts</Button>}</Group></Group>
    <ContactTable contacts={displayedContacts} onEdit={(record) => { setSelected(record); setOpened(true); }} isAdmin={isAdmin} onDelete={(record) => setDeletionTarget({ id: record.id, name: [record.first_name, record.last_name].filter(Boolean).join(" ") })} />
    {deletionTarget && <RecordDeletionDialog entity="contact" target={deletionTarget} isAdmin={isAdmin}
      onClose={() => setDeletionTarget(undefined)} onDeleted={refresh} />}
    <ContactForm opened={opened} contact={selected} onClose={close} onSaved={async () => { await refresh(); close(); }} />
  </>;
}
