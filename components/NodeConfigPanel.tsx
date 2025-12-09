import React, { useEffect, useState } from 'react';
import { Node } from 'reactflow';
import { NodeType, AutomationAction } from '../types';
import { fetchAutomations } from '../services/apiService';
import { X, Settings2, Copy } from 'lucide-react';
import { 
    Box, 
    Typography, 
    IconButton, 
    TextField, 
    Select, 
    MenuItem, 
    FormControl, 
    InputLabel,
    Paper,
    Stack,
    Chip,
    Fade,
    Tooltip
} from '@mui/material';
import { styled } from '@mui/material/styles';

interface NodeConfigPanelProps {
  selectedNode: Node | null;
  setNodes: React.Dispatch<React.SetStateAction<Node[]>>;
  onClose: () => void;
  onDuplicate: () => void;
}

const FloatingPanel = styled(Paper)(({ theme }) => ({
    width: 320,
    maxHeight: 'calc(100vh - 120px)',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderRadius: 12,
    boxShadow: theme.shadows[6],
    overflow: 'hidden',
    border: `1px solid ${theme.palette.divider}`,
}));

const Header = styled(Box)(({ theme }) => ({
    padding: theme.spacing(2),
    borderBottom: `1px solid ${theme.palette.divider}`,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: `linear-gradient(to right, ${theme.palette.grey[50]}, white)`,
}));

const Content = styled(Box)(({ theme }) => ({
    padding: theme.spacing(3),
    flex: 1,
    overflowY: 'auto',
}));

const NodeConfigPanel: React.FC<NodeConfigPanelProps> = ({ selectedNode, setNodes, onClose, onDuplicate }) => {
  const [automations, setAutomations] = useState<AutomationAction[]>([]);
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    fetchAutomations().then(setAutomations);
  }, []);

  useEffect(() => {
    if (selectedNode) {
      setFormData({ ...selectedNode.data });
    }
  }, [selectedNode]);

  if (!selectedNode) return null;

  const handleChange = (field: string, value: any) => {
    const newData = { ...formData, [field]: value };
    setFormData(newData);
    
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === selectedNode.id) {
          return { ...node, data: newData };
        }
        return node;
      })
    );
  };

  const renderFields = () => {
    switch (selectedNode.type) {
      case NodeType.START:
        return (
          <Stack spacing={2.5}>
               <TextField
                 label="Workflow Title"
                  variant="outlined"
                 fullWidth
                 size="small"
                 value={formData.label || ''}
                 onChange={(e) => handleChange('label', e.target.value)}
               />
               <Paper variant="outlined" sx={{ p: 2, bgcolor: 'primary.50', borderColor: 'primary.100', borderRadius: 2 }}>
                   <Typography variant="caption" color="primary.main" fontWeight={500}>
                       Start Trigger
                   </Typography>
                   <Typography variant="caption" display="block" color="text.secondary" mt={0.5}>
                       Configures how this workflow is initiated (e.g., API call, Form Submission).
                   </Typography>
               </Paper>
          </Stack>
        );

      case NodeType.TASK:
        return (
          <Stack spacing={2.5}>
             <TextField
               label="Task Title"
               variant="outlined"
               fullWidth
               size="small"
               value={formData.label || ''}
               onChange={(e) => handleChange('label', e.target.value)}
             />
             <TextField
               label="Description"
               variant="outlined"
               fullWidth
               multiline
               rows={3}
               size="small"
               value={formData.description || ''}
               onChange={(e) => handleChange('description', e.target.value)}
             />
             <TextField
               label="Assignee"
               variant="outlined"
               fullWidth
               size="small"
               placeholder="e.g. hr-onboarding"
               value={formData.assignee || ''}
               onChange={(e) => handleChange('assignee', e.target.value)}
             />
             <TextField
               label="Due Date"
               type={formData.dueDate ? "date" : "text"}
               variant="outlined"
               fullWidth
               size="small"
               value={formData.dueDate || ''}
               onChange={(e) => handleChange('dueDate', e.target.value)}
               onFocus={(e) => (e.target as HTMLInputElement).type = 'date'}
               onBlur={(e) => {
                 if (!e.target.value) (e.target as HTMLInputElement).type = 'text';
               }}
               InputLabelProps={{ shrink: true }}
             />
          </Stack>
        );

      case NodeType.APPROVAL:
         return (
            <Stack spacing={2.5}>
                <TextField
                   label="Step Name"
                   variant="outlined"
                   fullWidth
                   size="small"
                   value={formData.label || ''}
                   onChange={(e) => handleChange('label', e.target.value)}
                 />
                <FormControl fullWidth size="small">
                    <InputLabel id="approver-role-label">Approver Role</InputLabel>
                    <Select
                        labelId="approver-role-label"
                        value={formData.approverRole || ''}
                        label="Approver Role"
                        onChange={(e) => handleChange('approverRole', e.target.value)}
                    >
                        <MenuItem value="Manager">Manager</MenuItem>
                        <MenuItem value="HRBP">HR Business Partner</MenuItem>
                        <MenuItem value="Director">Director</MenuItem>
                        <MenuItem value="IT_Admin">IT Admin</MenuItem>
                        <MenuItem value="Finance">Finance Controller</MenuItem>
                    </Select>
                </FormControl>
                <TextField
                    label="Auto-Approve Threshold ($)"
                    type="number"
                    variant="outlined"
                    fullWidth
                    size="small"
                    value={formData.autoApproveThreshold || 0}
                    onChange={(e) => handleChange('autoApproveThreshold', parseInt(e.target.value))}
                />
            </Stack>
         );
      
      case NodeType.AUTOMATION:
        const selectedAction = automations.find(a => a.id === formData.actionId);
        return (
            <Stack spacing={2.5}>
                 <TextField
                   label="Step Name"
                   variant="outlined"
                   fullWidth
                   size="small"
                   value={formData.label || ''}
                   onChange={(e) => handleChange('label', e.target.value)}
                 />
                <FormControl fullWidth size="small">
                    <InputLabel id="action-select-label">Action</InputLabel>
                    <Select
                        labelId="action-select-label"
                        value={formData.actionId || ''}
                        label="Action"
                        onChange={(e) => handleChange('actionId', e.target.value)}
                    >
                        {automations.map(a => (
                            <MenuItem key={a.id} value={a.id}>{a.label}</MenuItem>
                        ))}
                    </Select>
                </FormControl>
                {selectedAction && (
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                        <Typography variant="caption" fontWeight="bold" sx={{ mb: 1, display: 'block', color: 'text.secondary', textTransform: 'uppercase' }}>
                            Parameters
                        </Typography>
                        <Stack spacing={2}>
                            {selectedAction.params.map(param => (
                                <TextField
                                    key={param}
                                    label={param.toUpperCase().replace('_', ' ')}
                                    variant="outlined"
                                    fullWidth
                                    size="small"
                                    placeholder="Enter value..."
                                />
                            ))}
                        </Stack>
                    </Paper>
                )}
            </Stack>
        );

      case NodeType.END:
        return (
            <Stack spacing={2.5}>
                <TextField
                   label="Step Name"
                   variant="outlined"
                   fullWidth
                   size="small"
                   value={formData.label || ''}
                   onChange={(e) => handleChange('label', e.target.value)}
                 />
                 <TextField
                   label="End Message"
                   variant="outlined"
                   fullWidth
                   multiline
                   rows={3}
                   size="small"
                   value={formData.endMessage || ''}
                   onChange={(e) => handleChange('endMessage', e.target.value)}
                 />
            </Stack>
        );

      default:
        return <Typography color="text.secondary">Select a node to configure.</Typography>;
    }
  };

  return (
    <Fade in={!!selectedNode}>
      <FloatingPanel elevation={4}>
        <Header>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Settings2 size={18} />
              <Typography variant="subtitle2" fontWeight="bold">Properties</Typography>
          </Box>
          <Box>
            <Tooltip title="Duplicate Node">
                <IconButton size="small" onClick={onDuplicate} sx={{ mr: 0.5 }}>
                    <Copy size={16} />
                </IconButton>
            </Tooltip>
            <IconButton size="small" onClick={onClose}>
                <X size={18} />
            </IconButton>
          </Box>
        </Header>
        <Content>
          <Box sx={{ mb: 3 }}>
              <Chip 
                  label={`${selectedNode.type.replace('Node', '')}`} 
                  size="small" 
                  color="primary"
                  variant="outlined"
                  sx={{ borderRadius: 1, textTransform: 'uppercase', fontWeight: 700, fontSize: '0.7rem' }} 
              />
              <Typography variant="caption" display="block" color="text.disabled" sx={{ mt: 0.5, fontFamily: 'monospace' }}>
                  #{selectedNode.id}
              </Typography>
          </Box>
          {renderFields()}
        </Content>
      </FloatingPanel>
    </Fade>
  );
};

export default NodeConfigPanel;