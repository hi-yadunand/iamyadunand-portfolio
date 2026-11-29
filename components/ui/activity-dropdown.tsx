"use client";

import { Select } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import styles from "./activity-dropdown.module.css";

type DropdownOption = {
  value: string | null;
  label: string;
};

type ActivityDropdownProps = {
  id: string;
  name: string;
  label: string;
  options: readonly DropdownOption[];
};

export function ActivityDropdown({ id, name, label, options }: ActivityDropdownProps) {
  return (
    <Select.Root name={name} items={options} defaultValue={null} modal={false}>
      <Select.Label className={styles.label}>{label}</Select.Label>
      <Select.Trigger id={id} className={styles.trigger}>
        <Select.Value />
        <Select.Icon className={styles.chevron}>
          <ChevronDown size={18} aria-hidden="true" />
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Positioner
          className={styles.positioner}
          alignItemWithTrigger={false}
          align="start"
          sideOffset={8}
          collisionPadding={12}
        >
          <Select.Popup className={styles.popup}>
            <Select.List className={styles.list} data-lenis-prevent="">
              {options.map(({ value, label }, index) => (
                <Select.Item
                  key={value ?? ""}
                  value={value}
                  className={styles.option}
                  style={{ animationDelay: `${index * 30}ms` }}
                >
                  <Select.ItemText>{label}</Select.ItemText>
                  <Select.ItemIndicator className={styles.indicator}>
                    <Check size={16} aria-hidden="true" />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
