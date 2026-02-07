import React, { useEffect, useRef } from 'react';
import { TaskLogItem } from '../types';

interface TaskLogProps {
  logs: TaskLogItem[];
}

const TaskLog: React.FC<TaskLogProps> = ({ logs }) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  if (logs.length === 0) return null;

  return (
    <div className="pheba-terminal w-full h-64 overflow-y-auto relative mb-8">
      <div className="absolute top-0 right-0 p-2 text-xs text-green-500 bg-black border border-green-500">
        SYSTEM_LOG::MONITORING
      </div>
      <div className="space-y-2 mt-6">
        {logs.map((log) => (
          <div key={log.id} className="flex items-start gap-2">
            <span className="shrink-0 font-bold">
              {log.status === 'completed' && <span className="text-green-500">[OK]</span>}
              {log.status === 'pending' && <span className="text-yellow-500 animate-pulse">[BUSY]</span>}
              {log.status === 'failed' && <span className="text-red-500">[ERR]</span>}
            </span>
            <span className={`${log.status === 'completed' ? 'text-green-700' : 'text-green-400'}`}>
              {log.message}
            </span>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
};

export default TaskLog;