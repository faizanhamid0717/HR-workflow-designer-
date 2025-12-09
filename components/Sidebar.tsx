import React from 'react';
import { NodeType } from '../types';
import { PlayCircle, CheckSquare, ShieldCheck, Zap, StopCircle, GripVertical, MousePointer2, Box as BoxIcon } from 'lucide-react';
import { 
  Typography, 
  List, 
  ListItem, 
  Box,
} from '@mui/material';
import { styled, alpha } from '@mui/material/styles';

const SidebarContainer = styled(Box)(({ theme }) => ({
  width: 280,
  height: '100%',
  // Solid dark background to match Navbar
  backgroundColor: '#0f172a', 
  borderRight: '1px solid #1e293b',
  display: 'flex',
  flexDirection: 'column',
  zIndex: 10,
  color: '#f8fafc',
}));

const SidebarHeader = styled(Box)(({ theme }) => ({
  padding: theme.spacing(3, 2, 1, 2), // Top padding to give space from Navbar
  backgroundColor: '#0f172a',
}));

const DraggableItem = styled(ListItem)(({ theme }) => ({
  marginBottom: theme.spacing(1.5),
  // Increased visibility: brighter border and slightly more opaque background
  border: '1px solid rgba(255,255,255,0.15)',
  borderRadius: 8,
  backgroundColor: 'rgba(255,255,255,0.06)', 
  cursor: 'grab',
  transition: 'all 0.2s ease',
  padding: theme.spacing(1.5),
  '&:hover': {
    borderColor: 'rgba(255,255,255,0.4)', 
    backgroundColor: 'rgba(255,255,255,0.12)',
    transform: 'translateY(-2px)',
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
  },
  '&:active': {
    cursor: 'grabbing',
    transform: 'scale(0.98)',
  }
}));

const CategoryTitle = styled(Typography)(({ theme }) => ({
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    fontWeight: 700,
    color: '#94a3b8', // Slate-400
    letterSpacing: '0.1em',
    marginTop: theme.spacing(3),
    marginBottom: theme.spacing(1.5),
    paddingLeft: theme.spacing(1),
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
    '&::after': {
        content: '""',
        flex: 1,
        height: '1px',
        background: 'rgba(255,255,255,0.1)'
    }
}));

const IconBox = styled(Box)<{ bgcolor: string; color: string }>(({ bgcolor, color }) => ({
  width: 32,
  height: 32,
  borderRadius: 8,
  // Make icons pop against dark background
  backgroundColor: alpha(bgcolor, 0.15), 
  color: color, 
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: 12,
  border: `1px solid ${alpha(color, 0.2)}`,
}));

const Sidebar = () => {
  const onDragStart = (event: React.DragEvent, nodeType: NodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const NodeItem = ({ type, label, icon: Icon, colorText, desc }: any) => (
    <DraggableItem 
      onDragStart={(event) => onDragStart(event, type)}
      draggable
      disablePadding
    >
      <GripVertical size={16} color="#64748b" style={{ marginRight: 8 }} />
      <IconBox bgcolor={colorText} color={colorText}>
        <Icon size={18} />
      </IconBox>
      <Box>
        <Typography variant="body2" fontWeight={600} sx={{ color: '#f1f5f9' }}>
            {label}
        </Typography>
        <Typography variant="caption" sx={{ fontSize: '0.7rem', display: 'block', color: '#94a3b8' }}>
            {desc}
        </Typography>
      </Box>
    </DraggableItem>
  );

  return (
    <SidebarContainer>
      <SidebarHeader>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
             <BoxIcon size={14} color="#64748b" />
             <Typography variant="overline" fontWeight="700" color="#94a3b8" sx={{ letterSpacing: '0.1em' }}>
                COMPONENTS
             </Typography>
        </Box>
      </SidebarHeader>
      
      <Box sx={{ p: 2, overflowY: 'auto', flex: 1, '&::-webkit-scrollbar': { width: '4px' }, '&::-webkit-scrollbar-thumb': { bgcolor: '#334155', borderRadius: 4 } }}>
        
        <CategoryTitle>Triggers</CategoryTitle>
        <List disablePadding>
          <NodeItem 
            type={NodeType.START} 
            label="Start Trigger" 
            desc="Webhook, Form, Schedule"
            icon={PlayCircle} 
            colorText="#60a5fa" // blue-400
          />
        </List>

        <CategoryTitle>Logic</CategoryTitle>
        <List disablePadding>
          <NodeItem 
            type={NodeType.TASK} 
            label="Human Task" 
            desc="Review, Input, Verify"
            icon={CheckSquare} 
            colorText="#34d399" // emerald-400
          />
          <NodeItem 
            type={NodeType.APPROVAL} 
            label="Approval" 
            desc="Gateway decision"
            icon={ShieldCheck} 
            colorText="#c084fc" // purple-400
          />
        </List>

        <CategoryTitle>Actions</CategoryTitle>
        <List disablePadding>
          <NodeItem 
            type={NodeType.AUTOMATION} 
            label="Automation" 
            desc="API, Email, DB, Slack"
            icon={Zap} 
            colorText="#fb923c" // orange-400
          />
        </List>

        <CategoryTitle>Termination</CategoryTitle>
        <List disablePadding>
          <NodeItem 
            type={NodeType.END} 
            label="End Flow" 
            desc="Stop execution"
            icon={StopCircle} 
            colorText="#f87171" // red-400
          />
        </List>

        <Box sx={{ mt: 4, p: 2, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2, border: '1px dashed #334155' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <MousePointer2 size={16} color="#94a3b8" />
                <Typography variant="caption" fontWeight="bold" sx={{ color: '#cbd5e1' }}>Pro Tip</Typography>
            </Box>
            <Typography variant="caption" sx={{ display: 'block', color: '#64748b' }}>
                Hold <strong>Shift</strong> while selecting to grab multiple nodes at once.
            </Typography>
        </Box>

      </Box>
    </SidebarContainer>
  );
};

export default Sidebar;