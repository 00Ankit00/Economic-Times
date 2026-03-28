import { useEffect, useState } from 'react';
import { AuditEntry } from '../types';

export function useWorkflowStream(workflowId: string | null) {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [workflowStatus, setWorkflowStatus] = useState<string>('pending');
  const [errorCount, setErrorCount] = useState<number>(0);
  const [isComplete, setIsComplete] = useState<boolean>(false);
  const [isEscalated, setIsEscalated] = useState<boolean>(false);

  useEffect(() => {
    if (!workflowId) {
      setEntries([]);
      setCurrentStep(0);
      setWorkflowStatus('pending');
      setErrorCount(0);
      setIsComplete(false);
      setIsEscalated(false);
      return;
    }

    setEntries([]); 
    let retryCount = 0;
    let es: EventSource;

    function connect() {
      es = new EventSource(`/api/stream/${workflowId}`);

      es.onmessage = (event) => {
        if (event.data === 'heartbeat') return;

        try {
          const entry: AuditEntry = JSON.parse(event.data);
          setEntries((prev) => {
            if (entry.id && prev.find(e => e.id === entry.id)) return prev;
            return [...prev, entry];
          });

          if (entry.step_number && entry.step_number > currentStep) {
            setCurrentStep(entry.step_number);
          }

          if (entry.recovery_used === 1) {
            setErrorCount(c => c + 1);
          }

          if (entry.action_taken === 'workflow_complete') {
            setWorkflowStatus('complete');
            setIsComplete(true);
          } else if (entry.status) {
            setWorkflowStatus(entry.status);
          }

          if (entry.status === 'escalated') {
            setIsEscalated(true);
            setWorkflowStatus('escalated');
          }

        } catch (err) {
          console.error('Failed to parse SSE data', err);
        }
      };

      es.onerror = () => {
        console.warn('SSE connection error, attempting reconnect...');
        es.close();
        if (retryCount < 5) {
          retryCount++;
          setTimeout(connect, 3000);
        }
      };
    }

    connect();

    return () => {
      if (es) es.close();
    };
  }, [workflowId]);

  return {
    entries,
    currentStep,
    workflowStatus,
    errorCount,
    isComplete,
    isEscalated
  };
}
