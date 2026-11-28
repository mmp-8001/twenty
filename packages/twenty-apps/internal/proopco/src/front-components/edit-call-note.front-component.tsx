import 'twenty-ui/style.css';
import 'twenty-ui/theme-dark.css';
import 'twenty-ui/theme-light.css';

import { useEffect, useState } from 'react';
import { CoreApiClient } from 'twenty-client-sdk/core';
import { RestApiClient } from 'twenty-client-sdk/rest';
import { defineFrontComponent } from 'twenty-sdk/define';
import {
  enqueueSnackbar,
  msg,
  useColorScheme,
  useSelectedRecordIds,
  useTranslate,
} from 'twenty-sdk/front-component';
import { Button, Textarea } from 'twenty-ui/primitives/input';
import { THEME_DARK, THEME_LIGHT, ThemeProvider } from 'twenty-ui/theme';

import { type RefusalCode } from 'src/constants/refusal-codes.constant';
import { EDIT_CALL_NOTE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { formStyles as styles } from 'src/front-components/utils/form-styles.util';
import { closeFormPanel, showServerError } from 'src/front-components/utils/server-error.util';

const ERROR_MESSAGES: Partial<Record<RefusalCode, ReturnType<typeof msg>>> = {
  NOT_AUTHOR: msg('Only the author can edit this note.'),
  NO_ACTIVE_AGENT: msg('This user has no active agent.'),
  AGENT_FROZEN: msg('This agent is frozen.'),
};

const EditCallNote = () => {
  const callId = useSelectedRecordIds()[0];
  const { t } = useTranslate();
  const colorScheme = useColorScheme();
  const [note, setNote] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    new CoreApiClient()
      .query({ calls: { __args: { filter: { id: { eq: callId } } }, edges: { node: { note: true } } } })
      .then((result: unknown) => {
        const edges = (result as unknown as { calls?: { edges?: { node: { note: string | null } }[] } }).calls?.edges;

        setNote(edges?.[0]?.node.note ?? '');
      });
  }, [callId]);

  const save = async () => {
    setSubmitting(true);

    try {
      await new RestApiClient().post('/s/calls/edit-note', { callId, note });
      await enqueueSnackbar({ message: t(msg('Note saved.')), variant: 'success' });
      closeFormPanel();
    } catch (error) {
      await showServerError(error, ERROR_MESSAGES, t, msg('Something went wrong.'));
      setSubmitting(false);
    }
  };

  return (
    <ThemeProvider colorScheme={colorScheme} theme={colorScheme === 'dark' ? THEME_DARK : THEME_LIGHT}>
      <div style={styles.container}>
        <div style={styles.body}>
          <h2 style={styles.title}>{t(msg('Edit note'))}</h2>
          <Textarea value={note ?? ''} disabled={note === null} onValueChange={setNote} aria-label={t(msg('Edit note'))} />
        </div>
        <div style={styles.footer}>
          <Button variant="outline" color="neutral" onClick={closeFormPanel} disabled={submitting}>
            {t(msg('Cancel'))}
          </Button>
          <Button variant="solid" color="accent" onClick={save} disabled={note === null} loading={submitting}>
            {t(msg('Save'))}
          </Button>
        </div>
      </div>
    </ThemeProvider>
  );
};

export default defineFrontComponent({
  universalIdentifier: EDIT_CALL_NOTE_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'edit-call-note',
  description: 'Side-panel form where the author edits the note of a saved call.',
  component: EditCallNote,
});
