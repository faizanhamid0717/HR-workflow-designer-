import React, { useState } from 'react';
import { Play, AlertTriangle, CheckCircle, XCircle, ChevronUp, ChevronDown, Terminal } from 'lucide-react';
import { Node, Edge } from 'reactflow';
import { simulateWorkflow } from '../services/apiService';
import { SimulationResult } from '../types';
import { 
    Box, 
    Typography, 
    Button, 
    Paper, 
    List, 
    ListItem, 
    CircularProgress,
    Chip,
    IconButton,
    Collapse
} from '@mui/material';
import { styled } from '@mui/material/styles';

interface SimulationPanelProps {
  nodes: Node[];
  edges: Edge[];
}

const FloatingPanel = styled(Paper)(({ theme }) => ({
    width: '600px',
    maxWidth: '90vw',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#0f172a', // slate-900
    color: theme.palette.common.white,
    borderRadius: '16px 16px 0 0',
    overflow: 'hidden',
    boxShadow: '0 -4px 20px rgba(0,0,0,0.3)',
}));

const Header = styled(Box)(({ theme }) => ({
    padding: theme.spacing(1.5, 2.5),
    borderBottom: '1px solid #1e293b',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#020617', // slate-950
    cursor: 'pointer',
    '&:hover': {
        backgroundColor: '#0f172a',
    }
}));

const LogArea = styled(Box)({
    height: 300,
    overflowY: 'auto',
    padding: 16,
    fontFamily: 'monospace',
    fontSize: '0.875rem',
    backgroundColor: '#0f172a',
});

const SimulationPanel: React.FC<SimulationPanelProps> = ({ nodes, edges }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);

  const runSimulation = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setLoading(true);
    setResult(null);
    setIsOpen(true); // Auto expand
    try {
      const simResult = await simulateWorkflow(nodes, edges);
      setResult(simResult);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FloatingPanel elevation={10}>
      <Header onClick={() => setIsOpen(!isOpen)}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Terminal size={18} color="#94a3b8" />
            <Typography variant="subtitle2" fontWeight={600} color="#e2e8f0">
                Live Simulation
            </Typography>
            
            {result?.success === true && (
                <Chip icon={<CheckCircle size={14} color="#10b981" />} label="Passed" size="small" sx={{ height: 20, bgcolor: 'rgba(16, 185, 129, 0.2)', color: '#34d399', border: '1px solid #059669' }} />
            )}
            {result?.success === false && (
                <Chip icon={<XCircle size={14} color="#ef4444" />} label="Failed" size="small" sx={{ height: 20, bgcolor: 'rgba(239, 68, 68, 0.2)', color: '#f87171', border: '1px solid #b91c1c' }} />
            )}
        </Box>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button
                variant="contained"
                color="primary"
                size="small"
                disabled={loading}
                onClick={runSimulation}
                startIcon={loading ? <CircularProgress size={16} color="inherit" /> : <Play size={16} fill="currentColor" />}
                sx={{ 
                    textTransform: 'none', 
                    height: 28, 
                    fontSize: '0.8rem',
                    boxShadow: 'none'
                }}
            >
            {loading ? 'Running...' : 'Run Test'}
            </Button>
            <IconButton size="small" sx={{ color: '#94a3b8' }}>
                {isOpen ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
            </IconButton>
        </Box>
      </Header>
      
      <Collapse in={isOpen}>
        <LogArea>
            {!result && !loading && (
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', opacity: 0.4 }}>
                    <Play size={48} style={{ marginBottom: 16 }} />
                    <Typography variant="body2">
                        Press "Run Test" to simulate the workflow logic.
                    </Typography>
                </Box>
            )}

            {result?.errors && (
                <Box sx={{ p: 2, mb: 2, bgcolor: 'rgba(127, 29, 29, 0.3)', border: '1px solid #7f1d1d', borderRadius: 1, color: '#fca5a5' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, fontWeight: 'bold' }}>
                        <AlertTriangle size={16}/> Execution Errors
                    </Box>
                    <List dense disablePadding>
                        {result.errors.map((e, i) => (
                            <ListItem key={i} disablePadding sx={{ display: 'list-item', listStyleType: 'disc', ml: 2, fontSize: '0.85rem' }}>
                                {e}
                            </ListItem>
                        ))}
                    </List>
                </Box>
            )}

            {result?.logs && (
                <List disablePadding>
                    {result.logs.map((log) => (
                        <ListItem key={log.step} disablePadding sx={{ mb: 1.5, alignItems: 'flex-start' }}>
                            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', width: 80, pt: 0.5, flexShrink: 0, fontFamily: 'monospace' }}>
                                {`00:${String(log.step).padStart(2, '0')}`}ms
                            </Typography>
                            <Box sx={{ flex: 1 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                    <Box sx={{ 
                                        width: 6, 
                                        height: 6, 
                                        borderRadius: '50%', 
                                        bgcolor: log.status === 'success' ? '#10b981' : '#ef4444',
                                        boxShadow: log.status === 'success' ? '0 0 8px #10b981' : '0 0 8px #ef4444'
                                    }} />
                                    <Typography variant="body2" fontWeight="bold" sx={{ color: '#f1f5f9' }}>
                                        {log.label}
                                    </Typography>
                                    <Chip 
                                        label={log.nodeType.replace('Node', '')} 
                                        size="small" 
                                        sx={{ 
                                            height: 18, 
                                            fontSize: '0.6rem', 
                                            bgcolor: '#334155', 
                                            color: '#cbd5e1', 
                                            textTransform: 'uppercase',
                                            borderRadius: 0.5,
                                            fontWeight: 600
                                        }} 
                                    />
                                </Box>
                                <Typography variant="body2" sx={{ color: '#94a3b8', mt: 0.5, pl: 2.2, borderLeft: '1px solid #334155', fontFamily: 'sans-serif' }}>
                                    {log.message}
                                </Typography>
                            </Box>
                        </ListItem>
                    ))}
                </List>
            )}
        </LogArea>
      </Collapse>
    </FloatingPanel>
  );
};

export default SimulationPanel;
