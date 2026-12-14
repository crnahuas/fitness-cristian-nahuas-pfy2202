import { useEffect, useState } from "react";

export function useResource(loader, id, mode) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({
    loading: true,
    data: null,
    error: null,
  });
  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true, data: null, error: null });
    Promise.resolve()
      .then(() => loader(id, controller.signal, attempt ? null : mode))
      .then(
        (data) => {
          if (!controller.signal.aborted)
            setState({ loading: false, data, error: null });
        },
        () => {
          if (!controller.signal.aborted)
            setState({
              loading: false,
              data: null,
              error:
                "No pudimos cargar esta información. Revisa tu conexión y vuelve a intentarlo.",
            });
        },
      );
    return () => controller.abort();
  }, [loader, id, mode, attempt]);
  return { ...state, retry: () => setAttempt((value) => value + 1) };
}
