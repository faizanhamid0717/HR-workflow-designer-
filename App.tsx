import React, { useRef, useState } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  Controls,
  Background,
  MiniMap,
  Panel,
  useReactFlow
} from 'reactflow';
import { 
  Box, 
  CssBaseline, 
  ThemeProvider, 
  createTheme,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions,
  Button,
  Typography
} from '@mui/material';
import { styled } from '@mui/material/styles';

import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import NodeConfigPanel from './components/NodeConfigPanel';
import SimulationPanel from './components/SimulationPanel';
import WorkflowManager from './components/WorkflowManager';
import { useWorkflow } from './hooks/useWorkflow';
import { NODE_TYPES, INITIAL_NODES } from './constants';
import { 
    saveWorkflow, 
    downloadWorkflow, 
    parseWorkflowFile, 
    SavedWorkflow 
} from './services/storageService';

const RootContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column', // Changed to column to stack Navbar on top
  width: '100vw',
  height: '100vh',
  overflow: 'hidden',
  backgroundColor: '#f8fafc',
});

const BodyContainer = styled(Box)({
  display: 'flex',
  flex: 1, // Takes remaining height
  flexDirection: 'row',
  overflow: 'hidden',
});

const CanvasArea = styled(Box)({
  flexGrow: 1,
  height: '100%',
  position: 'relative',
  backgroundColor: '#f8fafc',
});

const theme = createTheme({
  palette: {
    primary: {
      main: '#3b82f6', // Bright Blue
    },
    secondary: {
      main: '#64748b', // Slate
    },
    background: {
      default: '#f8fafc',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  shape: {
      borderRadius: 8,
  },
  components: {
      MuiButton: {
          styleOverrides: {
              root: { textTransform: 'none', fontWeight: 600 }
          }
      },
      MuiCssBaseline: {
          styleOverrides: {
              body: {
                  scrollbarWidth: 'thin',
                  '&::-webkit-scrollbar': {
                      width: '6px',
                      height: '6px',
                  },
                  '&::-webkit-scrollbar-thumb': {
                      backgroundColor: '#cbd5e1',
                      borderRadius: '3px',
                  },
              }
          }
      }
  }
});

const FlowArchitectContent = () => {
  // Access ReactFlow instance for Viewport management
  const { setViewport, getViewport } = useReactFlow();
  
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [managerOpen, setManagerOpen] = useState(false);
  const [workflowName, setWorkflowName] = useState('');

  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onDragOver,
    onDrop,
    onNodeClick,
    onPaneClick,
    setReactFlowInstance,
    selectedNode,
    setSelectedNode,
    setNodes,
    setEdges,
  } = useWorkflow();

  // --- Actions ---

  const handleSaveClick = () => {
      setWorkflowName('');
      setSaveDialogOpen(true);
  };

  const handleConfirmSave = () => {
      if (workflowName.trim()) {
          const viewport = getViewport();
          saveWorkflow(workflowName, nodes, edges, viewport);
          setSaveDialogOpen(false);
      }
  };

  const handleLoadClick = () => {
      setManagerOpen(true);
  };

  const handleLoadWorkflow = (workflow: SavedWorkflow) => {
      setNodes(workflow.nodes);
      setEdges(workflow.edges);
      
      // Restore viewport if available
      if (workflow.viewport) {
          setViewport(workflow.viewport);
      }

      setManagerOpen(false);
  };

  const handleExport = () => {
      const viewport = getViewport();
      downloadWorkflow(nodes[0]?.data?.label || 'workflow', nodes, edges, viewport);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          try {
              const { nodes: loadedNodes, edges: loadedEdges, viewport } = await parseWorkflowFile(file);
              setNodes(loadedNodes);
              setEdges(loadedEdges);
              if (viewport) {
                  setViewport(viewport);
              }
          } catch (err) {
              alert('Failed to import workflow file.');
          }
      }
  };

  const handleClear = () => {
      if (confirm('Are you sure you want to clear the canvas?')) {
          setNodes(INITIAL_NODES);
          setEdges([]);
          setViewport({ x: 0, y: 0, zoom: 1});
      }
  };

  const handleDuplicateNode = () => {
      if (!selectedNode) return;
      
      const newId = `${selectedNode.type}-${Date.now()}`;
      const offset = 50;

      const newNode = {
          ...selectedNode,
          id: newId,
          position: {
              x: selectedNode.position.x + offset,
              y: selectedNode.position.y + offset,
          },
          data: {
              ...selectedNode.data,
              label: `${selectedNode.data.label} (Copy)`
          },
          selected: true
      };

      setNodes((nds) => nds.map(n => ({...n, selected: false})).concat(newNode));
      setSelectedNode(newNode);
  };

  return (
    <RootContainer>
      <CssBaseline />
      
      {/* 1. Top Navigation (Full Width) */}
      <Navbar 
        onSave={handleSaveClick} 
        onLoad={handleLoadClick} 
        onExport={handleExport}
        onImport={handleImport as any}
        onClear={handleClear}
      />

      <BodyContainer>
          {/* 2. Left Sidebar (Docked) */}
          <Sidebar />

          {/* 3. Main Canvas Area */}
          <CanvasArea>
              
              <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onConnect={onConnect}
                  onInit={setReactFlowInstance}
                  onDrop={onDrop}
                  onDragOver={onDragOver}
                  onNodeClick={onNodeClick}
                  onPaneClick={onPaneClick}
                  nodeTypes={NODE_TYPES}
                  fitView
                  attributionPosition="bottom-left"
                  proOptions={{ hideAttribution: true }}
              >
                  <Background color="#94a3b8" gap={20} size={1} />
                  <Controls position="bottom-right" showInteractive={false} />
                  <MiniMap 
                    position="bottom-right" 
                    style={{ marginBottom: 40, marginRight: 50, borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                    nodeColor={(n) => {
                        if (n.type === 'startNode') return '#3b82f6';
                        if (n.type === 'endNode') return '#ef4444';
                        return '#cbd5e1';
                    }}
                  />

                  {/* Config Panel (Floating Right) */}
                  <Panel position="top-right" style={{ marginTop: 20, marginRight: 20, pointerEvents: 'none' }}>
                      {selectedNode && (
                        <Box sx={{ pointerEvents: 'all' }}>
                          <NodeConfigPanel 
                              selectedNode={selectedNode} 
                              setNodes={setNodes} 
                              onClose={() => setSelectedNode(null)}
                              onDuplicate={handleDuplicateNode} 
                          />
                        </Box>
                      )}
                  </Panel>
                  
                  {/* Simulation Panel (Floating Bottom) */}
                  <Box sx={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', zIndex: 1000 }}>
                     <SimulationPanel nodes={nodes} edges={edges} />
                  </Box>

              </ReactFlow>
          </CanvasArea>
      </BodyContainer>

      {/* 4. Global Dialogs/Drawers */}
      <Dialog open={saveDialogOpen} onClose={() => setSaveDialogOpen(false)}>
          <DialogTitle>Save Workflow Blueprint</DialogTitle>
          <DialogContent>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Give your workflow a name to retrieve it later.
              </Typography>
              <TextField
                  autoFocus
                  margin="dense"
                  label="Workflow Name"
                  fullWidth
                  variant="outlined"
                  value={workflowName}
                  onChange={(e) => setWorkflowName(e.target.value)}
                  placeholder="e.g. Employee Onboarding v2"
                  onKeyDown={(e) => e.key === 'Enter' && handleConfirmSave()}
              />
          </DialogContent>
          <DialogActions>
              <Button onClick={() => setSaveDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleConfirmSave} variant="contained">Save Blueprint</Button>
          </DialogActions>
      </Dialog>

      <WorkflowManager 
        open={managerOpen} 
        onClose={() => setManagerOpen(false)} 
        onLoad={handleLoadWorkflow} 
      />

    </RootContainer>
  );
};

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <ReactFlowProvider>
        <FlowArchitectContent />
      </ReactFlowProvider>
    </ThemeProvider>
  );
}