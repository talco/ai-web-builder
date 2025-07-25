import type { Meta, StoryObj } from '@storybook/react';
import { BlockLibrary } from '../components/modern/BlockLibrary';
import { useState } from 'react';

const meta: Meta<typeof BlockLibrary> = {
  title: 'Editor/Block Library',
  component: BlockLibrary,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Block library for selecting and adding new blocks to the website.'
      }
    }
  },
  tags: ['autodocs'],
  argTypes: {
    onAddBlock: { action: 'block added' },
    onClose: { action: 'library closed' },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

// Default block library
export const Default: Story = {
  args: {
    isOpen: true,
  },
  render: (args) => {
    const [isOpen, setIsOpen] = useState(args.isOpen);
    
    return (
      <div style={{ minHeight: '600px', position: 'relative' }}>
        <button 
          onClick={() => setIsOpen(true)}
          style={{ 
            padding: '8px 16px', 
            backgroundColor: '#2563eb', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Open Block Library
        </button>
        
        <BlockLibrary
          {...args}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          onAddBlock={(blockType, targetLayoutId, targetCellId) => {
            console.log('Adding block:', { blockType, targetLayoutId, targetCellId });
            args.onAddBlock?.(blockType, targetLayoutId, targetCellId);
          }}
        />
      </div>
    );
  },
};

// Block library for adding to layout cell
export const AddToLayoutCell: Story = {
  args: {
    isOpen: true,
    targetLayoutId: "layout-1",
    targetCellId: "cell-2",
  },
  render: (args) => {
    const [isOpen, setIsOpen] = useState(args.isOpen);
    
    return (
      <div style={{ minHeight: '600px', position: 'relative' }}>
        <div style={{ 
          padding: '16px', 
          backgroundColor: '#f3f4f6', 
          borderRadius: '8px',
          marginBottom: '16px'
        }}>
          <h3 style={{ margin: 0, marginBottom: '8px' }}>Adding to Layout Cell</h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
            Target Layout: {args.targetLayoutId}, Cell: {args.targetCellId}
          </p>
        </div>
        
        <button 
          onClick={() => setIsOpen(true)}
          style={{ 
            padding: '8px 16px', 
            backgroundColor: '#2563eb', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Open Block Library
        </button>
        
        <BlockLibrary
          {...args}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          onAddBlock={(blockType, targetLayoutId, targetCellId) => {
            console.log('Adding block:', { blockType, targetLayoutId, targetCellId });
            args.onAddBlock?.(blockType, targetLayoutId, targetCellId);
          }}
        />
      </div>
    );
  },
};

// Closed state
export const Closed: Story = {
  args: {
    isOpen: false,
  },
  render: (args) => {
    const [isOpen, setIsOpen] = useState(args.isOpen);
    
    return (
      <div style={{ minHeight: '200px', position: 'relative', textAlign: 'center', paddingTop: '80px' }}>
        <p style={{ marginBottom: '16px', color: '#666' }}>Block Library is closed</p>
        <button 
          onClick={() => setIsOpen(true)}
          style={{ 
            padding: '8px 16px', 
            backgroundColor: '#2563eb', 
            color: 'white', 
            border: 'none', 
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Open Block Library
        </button>
        
        <BlockLibrary
          {...args}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          onAddBlock={(blockType, targetLayoutId, targetCellId) => {
            console.log('Adding block:', { blockType, targetLayoutId, targetCellId });
            setIsOpen(false);
            args.onAddBlock?.(blockType, targetLayoutId, targetCellId);
          }}
        />
      </div>
    );
  },
}; 