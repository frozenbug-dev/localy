import {File01Icon, Folder01Icon} from '@hugeicons/core-free-icons'
import {HugeiconsIcon} from '@hugeicons/react'
import type {Meta, StoryObj} from '@storybook/tanstack-react'
import {Collection} from 'react-aria-components'
import {useDragAndDrop} from 'react-aria-components/useDragAndDrop'
import {useTreeData} from 'react-aria-components/useTreeData'

import {Tree, TreeItem} from './tree'

const meta = {
  title: 'UI/Tree',
  component: Tree,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Tree>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Tree aria-label="File browser" className="w-64" defaultExpandedKeys={['docs', 'project']}>
      <TreeItem id="docs" title="Documents">
        <TreeItem
          id="project"
          title={
            <>
              <HugeiconsIcon icon={Folder01Icon} />
              Project
            </>
          }
        >
          <TreeItem
            id="weekly"
            title={
              <>
                <HugeiconsIcon icon={File01Icon} />
                Weekly Report
              </>
            }
          />
          <TreeItem
            id="budget"
            title={
              <>
                <HugeiconsIcon icon={File01Icon} />
                Budget
              </>
            }
          />
        </TreeItem>
      </TreeItem>
      <TreeItem
        id="photos"
        title={
          <>
            <HugeiconsIcon icon={Folder01Icon} />
            Photos
          </>
        }
      >
        <TreeItem
          id="img1"
          title={
            <>
              <HugeiconsIcon icon={File01Icon} />
              Image 1.png
            </>
          }
        />
        <TreeItem
          id="img2"
          title={
            <>
              <HugeiconsIcon icon={File01Icon} />
              Image 2.png
            </>
          }
        />
      </TreeItem>
    </Tree>
  ),
}

export const PlainText: Story = {
  render: () => (
    <Tree aria-label="Plain text tree" className="w-56" defaultExpandedKeys={['docs']}>
      <TreeItem id="docs" title="Documents">
        <TreeItem id="reports" title="Reports">
          <TreeItem id="q1" title="Q1 Review" />
          <TreeItem id="q2" title="Q2 Review" />
        </TreeItem>
        <TreeItem id="invoices" title="Invoices">
          <TreeItem id="inv1" title="Invoice #001" />
          <TreeItem id="inv2" title="Invoice #002" />
        </TreeItem>
      </TreeItem>
      <TreeItem id="settings" title="Settings" />
    </Tree>
  ),
}

export const WithIcons: Story = {
  render: () => (
    <Tree aria-label="Tree with icons" className="w-64" defaultExpandedKeys={['src', 'components']}>
      <TreeItem
        id="src"
        title={
          <>
            <HugeiconsIcon icon={Folder01Icon} />
            src
          </>
        }
      >
        <TreeItem
          id="components"
          title={
            <>
              <HugeiconsIcon icon={Folder01Icon} />
              components
            </>
          }
        >
          <TreeItem
            id="button"
            title={
              <>
                <HugeiconsIcon icon={File01Icon} />
                button.tsx
              </>
            }
          />
          <TreeItem
            id="card"
            title={
              <>
                <HugeiconsIcon icon={File01Icon} />
                card.tsx
              </>
            }
          />
          <TreeItem
            id="input"
            title={
              <>
                <HugeiconsIcon icon={File01Icon} />
                input.tsx
              </>
            }
          />
        </TreeItem>
        <TreeItem
          id="utils"
          title={
            <>
              <HugeiconsIcon icon={File01Icon} />
              utils.ts
            </>
          }
        />
        <TreeItem
          id="styles"
          title={
            <>
              <HugeiconsIcon icon={File01Icon} />
              styles.css
            </>
          }
        />
      </TreeItem>
      <TreeItem
        id="public"
        title={
          <>
            <HugeiconsIcon icon={Folder01Icon} />
            public
          </>
        }
      />
    </Tree>
  ),
}

export const WithLinks: Story = {
  render: () => (
    <Tree
      aria-label="Tree with links"
      selectionMode="multiple"
      className="w-64"
      defaultExpandedKeys={['bulbasaur', 'ivysaur']}
    >
      <TreeItem id="bulbasaur" href="https://pokemondb.net/pokedex/bulbasaur" target="_blank" title="Bulbasaur">
        <TreeItem id="ivysaur" href="https://pokemondb.net/pokedex/ivysaur" target="_blank" title="Ivysaur">
          <TreeItem id="venusaur" href="https://pokemondb.net/pokedex/venusaur" target="_blank" title="Venusaur" />
        </TreeItem>
        <TreeItem id="charmander" href="https://pokemondb.net/pokedex/charmander" target="_blank" title="Charmander">
          <TreeItem
            id="charmeleon"
            href="https://pokemondb.net/pokedex/charmeleon"
            target="_blank"
            title="Charmeleon"
          />
        </TreeItem>
      </TreeItem>
      <TreeItem id="squirtle" href="https://pokemondb.net/pokedex/squirtle" target="_blank" title="Squirtle">
        <TreeItem id="wartortle" href="https://pokemondb.net/pokedex/wartortle" target="_blank" title="Wartortle" />
      </TreeItem>
    </Tree>
  ),
}

function DragAndDropExample() {
  const tree = useTreeData({
    initialItems: [
      {
        id: '1',
        title: 'Documents',
        children: [
          {
            id: '2',
            title: 'Project',
            children: [
              {id: '3', title: 'Weekly Report', children: []},
              {id: '4', title: 'Budget', children: []},
            ],
          },
        ],
      },
      {
        id: '5',
        title: 'Photos',
        children: [
          {id: '6', title: 'Image 1', children: []},
          {id: '7', title: 'Image 2', children: []},
        ],
      },
    ],
    getKey: item => item.id,
    getChildren: item => item.children,
  })

  const {dragAndDropHooks} = useDragAndDrop({
    getItems: keys =>
      [...keys].map(key => {
        const item = tree.getItem(key)
        return {'text/plain': item?.value.title ?? ''}
      }),
    onMove(e) {
      if (e.target.dropPosition === 'before') {
        tree.moveBefore(e.target.key, e.keys)
      } else if (e.target.dropPosition === 'after') {
        tree.moveAfter(e.target.key, e.keys)
      } else if (e.target.dropPosition === 'on') {
        const keys = Array.from(e.keys)
        for (let i = 0; i < keys.length; i++) {
          tree.move(keys[i], e.target.key, i)
        }
      }
    },
  })

  return (
    <Tree
      aria-label="Drag and drop tree"
      selectionMode="multiple"
      className="w-64"
      items={tree.items}
      dragAndDropHooks={dragAndDropHooks}
    >
      {function renderItem(item) {
        return (
          <TreeItem title={item.value.title}>
            {item.children && <Collection items={item.children}>{renderItem}</Collection>}
          </TreeItem>
        )
      }}
    </Tree>
  )
}

export const DragAndDrop: Story = {
  render: () => <DragAndDropExample />,
}
