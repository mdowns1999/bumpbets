import { useCallback, useEffect, useState } from 'react';
import { getQuestions } from '../api/endpoints.js';

// One shared request per page load: the Quiz and Results both need the list
// (Results uses it to turn answer values back into labels).
let questionsPromise = null;
let questionsData = null;

function loadQuestions() {
  if (!questionsPromise) {
    questionsPromise = getQuestions().then(
      (questions) => {
        questionsData = questions;
        return questions;
      },
      (err) => {
        questionsPromise = null;
        throw err;
      },
    );
  }
  return questionsPromise;
}

/** GET /questions (never contains answers). */
export function useQuestions() {
  const [state, setState] = useState(() => ({ questions: questionsData, error: null }));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (state.questions) return undefined;
    let cancelled = false;
    loadQuestions().then(
      (questions) => !cancelled && setState({ questions, error: null }),
      (error) => !cancelled && setState({ questions: null, error }),
    );
    return () => {
      cancelled = true;
    };
  }, [attempt, state.questions]);

  const retry = useCallback(() => {
    setState({ questions: null, error: null });
    setAttempt((n) => n + 1);
  }, []);

  return {
    questions: state.questions,
    error: state.error,
    loading: !state.questions && !state.error,
    retry,
  };
}
