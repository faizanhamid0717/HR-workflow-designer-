import { Node, Edge, Viewport } from 'reactflow';
import { SavedWorkflow } from '../types';

const STORAGE_KEY = 'flow_architect_pro_saves';

export { type SavedWorkflow };

export const saveWorkflow = (name: string, nodes: Node[], edges: Edge[], viewport: Viewport): SavedWorkflow => {
  const saves = getSavedWorkflows();
  const newSave: SavedWorkflow = {
    id: crypto.randomUUID(),
    name,
    nodes,
    edges,
    viewport,
    updatedAt: new Date().toISOString(),
  };
  // Add to top of list
  saves.unshift(newSave);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saves));
  return newSave;
};

export const getSavedWorkflows = (): SavedWorkflow[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const deleteWorkflow = (id: string) => {
  const saves = getSavedWorkflows().filter(w => w.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saves));
};

export const downloadWorkflow = (name: string, nodes: Node[], edges: Edge[], viewport: Viewport) => {
  const data = JSON.stringify({ nodes, edges, viewport }, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${name.replace(/\s+/g, '_')}_workflow.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const parseWorkflowFile = async (file: File): Promise<{ nodes: Node[], edges: Edge[], viewport?: Viewport }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (!json.nodes || !json.edges) {
          reject(new Error('Invalid workflow file format'));
        } else {
          resolve(json);
        }
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsText(file);
  });
};