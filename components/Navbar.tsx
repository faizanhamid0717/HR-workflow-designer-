import React from 'react';
import { 
  AppBar, 
  Toolbar, 
  Typography, 
  Box, 
  Button, 
  Tooltip,
  IconButton
} from '@mui/material';
import { 
  Save, 
  FolderOpen, 
  Download, 
  Upload, 
  Trash2, 
  Layers
} from 'lucide-react';
import { styled } from '@mui/material/styles';

const FullWidthBar = styled(AppBar)(({ theme }) => ({
  background: '#0f172a', // Solid dark slate to match Sidebar
  borderBottom: '1px solid #1e293b',
  boxShadow: 'none',
  position: 'relative', // Flow relative to parent flex
  zIndex: theme.zIndex.drawer + 1, // Sit above sidebar if needed (though layout handles this)
  color: '#f8fafc',
}));

interface NavbarProps {
  onSave: () => void;
  onLoad: () => void;
  onExport: () => void;
  onImport: () => void;
  onClear: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onSave, onLoad, onExport, onImport, onClear }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <FullWidthBar>
      <Toolbar variant="dense" sx={{ gap: 2, px: 2, minHeight: 60 }}>
        {/* Brand */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pr: 3, borderRight: '1px solid rgba(255,255,255,0.1)' }}>
          <Layers size={24} color="#3b82f6" />
          <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: '-0.02em', color: '#f8fafc', fontSize: '1.125rem' }}>
            FlowArchitect <span style={{ color: '#3b82f6' }}>Pro</span>
          </Typography>
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        {/* Tools */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Button 
            startIcon={<FolderOpen size={16} />} 
            onClick={onLoad}
            size="small"
            sx={{ color: '#cbd5e1', textTransform: 'none', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.1)' } }}
          >
            Load
          </Button>
          <Button 
            startIcon={<Save size={16} />} 
            onClick={onSave}
            size="small"
            sx={{ color: '#cbd5e1', textTransform: 'none', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.1)' } }}
          >
            Save
          </Button>
          
          <Box sx={{ width: 1, height: 20, bgcolor: 'rgba(255,255,255,0.1)', mx: 1 }} />
          
          <Tooltip title="Export to JSON">
            <IconButton onClick={onExport} size="small" sx={{ color: '#94a3b8', '&:hover': { color: '#fff' } }}>
              <Download size={18} />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Import from JSON">
            <IconButton onClick={handleFileClick} size="small" sx={{ color: '#94a3b8', '&:hover': { color: '#fff' } }}>
              <Upload size={18} />
            </IconButton>
          </Tooltip>
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={onImport}
            style={{ display: 'none' }}
            accept=".json"
          />

          <Box sx={{ width: 1, height: 20, bgcolor: 'rgba(255,255,255,0.1)', mx: 1 }} />

          <Tooltip title="Clear Canvas">
             <IconButton onClick={onClear} size="small" sx={{ color: '#94a3b8', '&:hover': { color: '#ef4444' } }}>
                <Trash2 size={18} />
            </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
    </FullWidthBar>
  );
};

export default Navbar;