import React, { useEffect, useState } from 'react';
import { 
    Drawer,
    IconButton, 
    Typography, 
    Box, 
    Paper,
    Chip,
    InputAdornment,
    TextField,
    Button
} from '@mui/material';
import { Trash2, FolderOpen, X, Clock, GitBranch, Search, FileJson, ArrowRight } from 'lucide-react';
import { SavedWorkflow, getSavedWorkflows, deleteWorkflow } from '../services/storageService';
import { styled } from '@mui/material/styles';

interface WorkflowManagerProps {
    open: boolean;
    onClose: () => void;
    onLoad: (workflow: SavedWorkflow) => void;
}

const StyledDrawer = styled(Drawer)(({ theme }) => ({
    '& .MuiDrawer-paper': {
        width: '100%',
        height: '85vh', // 85% Height as requested
        backgroundColor: '#f8fafc',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        boxShadow: '0 -4px 20px rgba(0,0,0,0.1)',
    }
}));

const WorkflowManager: React.FC<WorkflowManagerProps> = ({ open, onClose, onLoad }) => {
    const [workflows, setWorkflows] = useState<SavedWorkflow[]>([]);
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (open) {
            setWorkflows(getSavedWorkflows());
        }
    }, [open]);

    const handleDelete = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this workflow permanently?')) {
            deleteWorkflow(id);
            setWorkflows(prev => prev.filter(w => w.id !== id));
        }
    };

    const filteredWorkflows = workflows.filter(w => 
        w.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <StyledDrawer
            anchor="bottom"
            open={open}
            onClose={onClose}
        >
            {/* Header */}
            <Box sx={{ 
                p: 3, 
                borderBottom: '1px solid #e2e8f0', 
                bgcolor: 'white', 
                position: 'sticky', 
                top: 0, 
                zIndex: 10,
                display: 'flex',
                flexDirection: 'column',
                gap: 2
            }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ p: 1.5, bgcolor: 'primary.50', borderRadius: 2, color: 'primary.main' }}>
                            <FolderOpen size={24} />
                        </Box>
                        <Box>
                            <Typography variant="h6" fontWeight="800" sx={{ color: '#0f172a' }}>Saved Workflows</Typography>
                            <Typography variant="body2" color="text.secondary">Manage your blueprints</Typography>
                        </Box>
                    </Box>
                    <IconButton onClick={onClose} sx={{ bgcolor: 'grey.100', '&:hover': { bgcolor: 'grey.200' } }}>
                        <X size={20} />
                    </IconButton>
                </Box>
                
                <TextField 
                    fullWidth 
                    placeholder="Search workflows..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                        startAdornment: <InputAdornment position="start"><Search size={18} color="#94a3b8" /></InputAdornment>,
                        sx: { borderRadius: 2, bgcolor: '#f8fafc' }
                    }}
                />
            </Box>

            {/* Grid Content */}
            <Box sx={{ 
                p: 4, 
                overflowY: 'auto', 
                flex: 1,
                bgcolor: '#f1f5f9'
            }}>
                {workflows.length === 0 ? (
                    <Box sx={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        height: '100%',
                        opacity: 0.6 
                    }}>
                        <FileJson size={48} strokeWidth={1} style={{ marginBottom: 16 }} />
                        <Typography variant="h6" fontWeight="600">No saved workflows found</Typography>
                        <Typography variant="body2" color="text.secondary">Save your first design to see it here.</Typography>
                    </Box>
                ) : (
                    <Box sx={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', 
                        gap: 3 
                    }}>
                        {filteredWorkflows.map((workflow) => (
                            <Paper 
                                key={workflow.id} 
                                elevation={0}
                                sx={{ 
                                    p: 2.5,
                                    borderRadius: 3,
                                    border: '1px solid #e2e8f0',
                                    transition: 'all 0.2s ease',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between',
                                    height: 180,
                                    '&:hover': {
                                        transform: 'translateY(-4px)',
                                        boxShadow: '0 12px 24px -10px rgba(0,0,0,0.1)',
                                        borderColor: 'primary.200'
                                    }
                                }}
                            >
                                <Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                                        <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#0f172a', lineHeight: 1.2 }}>
                                            {workflow.name}
                                        </Typography>
                                        <IconButton 
                                            size="small" 
                                            onClick={(e) => handleDelete(workflow.id, e)}
                                            sx={{ 
                                                color: '#94a3b8', 
                                                '&:hover': { color: 'error.main', bgcolor: 'error.50' } 
                                            }}
                                        >
                                            <Trash2 size={16} />
                                        </IconButton>
                                    </Box>
                                    <Typography variant="caption" sx={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                        <Clock size={12} /> Last updated: {new Date(workflow.updatedAt).toLocaleDateString()}
                                    </Typography>
                                </Box>

                                <Box>
                                    <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                        <Chip 
                                            size="small" 
                                            icon={<GitBranch size={12} />} 
                                            label={`${workflow.nodes.length} Nodes`}
                                            sx={{ bgcolor: 'primary.50', color: 'primary.700', fontWeight: 600, border: 'none' }}
                                        />
                                        <Chip 
                                            size="small" 
                                            label={new Date(workflow.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            sx={{ bgcolor: '#f1f5f9', color: '#64748b', border: 'none' }}
                                        />
                                    </Box>
                                    <Button 
                                        fullWidth 
                                        variant="outlined" 
                                        onClick={() => onLoad(workflow)}
                                        endIcon={<ArrowRight size={16} />}
                                        sx={{ 
                                            borderRadius: 2, 
                                            textTransform: 'none', 
                                            fontWeight: 600,
                                            border: '1px solid #e2e8f0',
                                            color: '#0f172a',
                                            '&:hover': {
                                                borderColor: 'primary.main',
                                                bgcolor: 'primary.50',
                                                color: 'primary.main'
                                            }
                                        }}
                                    >
                                        Load Blueprint
                                    </Button>
                                </Box>
                            </Paper>
                        ))}
                    </Box>
                )}
            </Box>
        </StyledDrawer>
    );
};

export default WorkflowManager;