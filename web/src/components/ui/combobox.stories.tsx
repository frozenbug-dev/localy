import type {Meta, StoryObj} from '@storybook/tanstack-react'
import {SearchIcon} from 'lucide-react'
import * as React from 'react'

import {Button} from './button'
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
} from './combobox'
import {InputGroupAddon} from './input-group'

const meta = {
  title: 'UI/Combobox',
  component: Combobox,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Combobox>

export default meta
type Story = StoryObj<typeof meta>

const frameworks = [
  {value: 'react', label: 'React'},
  {value: 'vue', label: 'Vue'},
  {value: 'angular', label: 'Angular'},
  {value: 'svelte', label: 'Svelte'},
  {value: 'solid', label: 'Solid'},
]

export const Default: Story = {
  render: () => {
    const [value, setValue] = React.useState<string | null>(null)
    return (
      <div className="w-72">
        <Combobox value={value} onValueChange={v => setValue(v as string | null)}>
          <ComboboxInput placeholder="Select a framework..." />
          <ComboboxContent>
            <ComboboxList>
              {frameworks.map(f => (
                <ComboboxItem key={f.value} value={f.value}>
                  {f.label}
                </ComboboxItem>
              ))}
            </ComboboxList>
            <ComboboxEmpty>No framework found</ComboboxEmpty>
          </ComboboxContent>
        </Combobox>
      </div>
    )
  },
}

export const WithGroups: Story = {
  render: () => {
    const [value, setValue] = React.useState<string | null>(null)
    return (
      <div className="w-72">
        <Combobox value={value} onValueChange={v => setValue(v as string | null)}>
          <ComboboxInput placeholder="Select a language..." />
          <ComboboxContent>
            <ComboboxList>
              <ComboboxGroup>
                <ComboboxLabel>Frontend</ComboboxLabel>
                <ComboboxItem value="react">React</ComboboxItem>
                <ComboboxItem value="vue">Vue</ComboboxItem>
                <ComboboxItem value="svelte">Svelte</ComboboxItem>
              </ComboboxGroup>
              <ComboboxSeparator />
              <ComboboxGroup>
                <ComboboxLabel>Backend</ComboboxLabel>
                <ComboboxItem value="node">Node.js</ComboboxItem>
                <ComboboxItem value="python">Python</ComboboxItem>
                <ComboboxItem value="go">Go</ComboboxItem>
              </ComboboxGroup>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
    )
  },
}

export const WithClear: Story = {
  render: () => {
    const [value, setValue] = React.useState<string | null>(null)
    return (
      <div className="w-72">
        <Combobox value={value} onValueChange={v => setValue(v as string | null)}>
          <ComboboxInput placeholder="Select a framework..." showClear />
          <ComboboxContent>
            <ComboboxList>
              {frameworks.map(f => (
                <ComboboxItem key={f.value} value={f.value}>
                  {f.label}
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
    )
  },
}

export const Empty: Story = {
  render: () => {
    const [value, setValue] = React.useState<string | null>(null)
    return (
      <div className="w-72">
        <Combobox value={value} onValueChange={v => setValue(v as string | null)}>
          <ComboboxInput placeholder="Select a framework..." />
          <ComboboxContent>
            <ComboboxList>
              <ComboboxEmpty>No framework found</ComboboxEmpty>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
    )
  },
}

export const WithAddon: Story = {
  render: () => {
    const [value, setValue] = React.useState<string | null>(null)
    return (
      <div className="w-72">
        <Combobox value={value} onValueChange={v => setValue(v as string | null)}>
          <ComboboxInput placeholder="Search frameworks...">
            <InputGroupAddon>
              <SearchIcon className="text-muted-foreground" />
            </InputGroupAddon>
          </ComboboxInput>
          <ComboboxContent>
            <ComboboxList>
              {frameworks.map(f => (
                <ComboboxItem key={f.value} value={f.value}>
                  {f.label}
                </ComboboxItem>
              ))}
            </ComboboxList>
            <ComboboxEmpty>No framework found</ComboboxEmpty>
          </ComboboxContent>
        </Combobox>
      </div>
    )
  },
}

export const Disabled: Story = {
  render: () => {
    const [value, setValue] = React.useState<string | null>('react')
    return (
      <div className="w-72">
        <Combobox value={value} onValueChange={v => setValue(v as string | null)}>
          <ComboboxInput disabled placeholder="Select a framework..." />
          <ComboboxContent>
            <ComboboxList>
              {frameworks.map(f => (
                <ComboboxItem key={f.value} value={f.value}>
                  {f.label}
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
    )
  },
}

export const MultiSelect: Story = {
  render: () => {
    const [value, setValue] = React.useState<string[]>(['react'])
    const anchorRef = React.useRef<HTMLDivElement>(null)
    return (
      <div className="w-72">
        <Combobox multiple value={value} onValueChange={v => setValue(v as string[])}>
          <ComboboxChips ref={anchorRef}>
            {value.map(v => (
              <ComboboxChip key={v} value={v}>
                {frameworks.find(f => f.value === v)?.label ?? v}
              </ComboboxChip>
            ))}
            <ComboboxChipsInput placeholder="Add frameworks..." />
          </ComboboxChips>
          <ComboboxContent anchor={anchorRef.current ?? undefined}>
            <ComboboxList>
              {frameworks
                .filter(f => !value.includes(f.value))
                .map(f => (
                  <ComboboxItem key={f.value} value={f.value}>
                    {f.label}
                  </ComboboxItem>
                ))}
            </ComboboxList>
            <ComboboxEmpty>No more frameworks</ComboboxEmpty>
          </ComboboxContent>
        </Combobox>
      </div>
    )
  },
}

const countries = [
  {code: 'ar', value: 'argentina', label: 'Argentina'},
  {code: 'au', value: 'australia', label: 'Australia'},
  {code: 'br', value: 'brazil', label: 'Brazil'},
  {code: 'ca', value: 'canada', label: 'Canada'},
  {code: 'cn', value: 'china', label: 'China'},
  {code: 'co', value: 'colombia', label: 'Colombia'},
  {code: 'eg', value: 'egypt', label: 'Egypt'},
  {code: 'fr', value: 'france', label: 'France'},
  {code: 'de', value: 'germany', label: 'Germany'},
  {code: 'it', value: 'italy', label: 'Italy'},
  {code: 'jp', value: 'japan', label: 'Japan'},
  {code: 'ke', value: 'kenya', label: 'Kenya'},
  {code: 'mx', value: 'mexico', label: 'Mexico'},
  {code: 'nz', value: 'new-zealand', label: 'New Zealand'},
  {code: 'ng', value: 'nigeria', label: 'Nigeria'},
  {code: 'za', value: 'south-africa', label: 'South Africa'},
  {code: 'kr', value: 'south-korea', label: 'South Korea'},
  {code: 'gb', value: 'united-kingdom', label: 'United Kingdom'},
  {code: 'us', value: 'united-states', label: 'United States'},
]

export const Popup: Story = {
  render: () => {
    const [value, setValue] = React.useState<string | null>(null)
    const selectedLabel = value ? (countries.find(c => c.value === value)?.label ?? value) : 'Select country'

    return (
      <div className="w-72">
        <Combobox value={value} onValueChange={v => setValue(v as string | null)}>
          <ComboboxTrigger
            render={
              <Button variant="outline" className="w-full justify-between font-normal">
                {selectedLabel}
              </Button>
            }
          />
          <ComboboxContent>
            <ComboboxInput showTrigger={false} placeholder="Search countries..." />
            <ComboboxList>
              {countries.map(country => (
                <ComboboxItem key={country.code} value={country.value}>
                  {country.label}
                </ComboboxItem>
              ))}
            </ComboboxList>
            <ComboboxEmpty>No country found</ComboboxEmpty>
          </ComboboxContent>
        </Combobox>
      </div>
    )
  },
}
