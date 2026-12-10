"use client";

import * as React from "react";
import { 
  PageHeader, 
  SectionHeader, 
  PageTitle, 
  CardContainer, 
  EmptyState, 
  LoadingState, 
  ErrorState, 
  StatusBadge, 
  Toolbar, 
  FilterBar 
} from "../cms/layout-components";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { 
  Select, 
  SelectTrigger, 
  SelectValue, 
  SelectContent, 
  SelectItem 
} from "../ui/select";
import { Checkbox } from "../ui/checkbox";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Dialog, DialogContent } from "../ui/dialog";
import { Sheet, SheetContent } from "../ui/sheet";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "../ui/dropdown-menu";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "../ui/tooltip";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "../ui/accordion";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Skeleton } from "../ui/skeleton";
import { Alert, AlertTitle, AlertDescription } from "../ui/alert";
import { Progress } from "../ui/progress";
import { Popover, PopoverTrigger, PopoverContent } from "../ui/popover";
import { Calendar } from "../ui/calendar";
import { Separator } from "../ui/separator";
import { BuilderBlock } from "./builder-types";

export interface BlockPreviewRendererProps {
  block: BuilderBlock;
  customRenderers?: Record<string, (properties: any) => React.ReactNode>;
}

export function BlockPreviewRenderer({ block, customRenderers }: BlockPreviewRendererProps) {
  const p = block.properties || {};

  // Check if a custom renderer is provided for this block type
  if (customRenderers && customRenderers[block.type]) {
    return <>{customRenderers[block.type](p)}</>;
  }

  switch (block.type) {
    case "page-header":
      return <PageHeader title={p.title} description={p.description} />;
    case "section-header":
      return <SectionHeader title={p.title} description={p.description} />;
    case "page-title":
      return <PageTitle>{p.title}</PageTitle>;
    case "card-container":
      return <CardContainer><p className="text-xs text-muted-foreground">{p.content}</p></CardContainer>;
    case "empty-state":
      return <EmptyState title={p.title} description={p.description} />;
    case "loading-state":
      return <LoadingState message={p.message} />;
    case "error-state":
      return <ErrorState title={p.title} message={p.message} />;
    case "status-badge":
      return <StatusBadge status={p.status} />;
    case "toolbar":
      return <Toolbar><p className="text-xs text-muted-foreground">{p.content}</p></Toolbar>;
    case "filter-bar":
      return <FilterBar><Input placeholder={p.placeholder} className="h-8 max-w-xs" disabled /></FilterBar>;
      
    case "button":
      return <Button className="w-fit">{p.label}</Button>;
    case "card":
      return <Card className="bg-card border-border"><CardContent className="p-4 text-xs text-muted-foreground">{p.content}</CardContent></Card>;
    case "input":
      return <Input placeholder={p.placeholder} disabled className="h-9 w-full text-xs" />;
    case "textarea":
      return <Textarea placeholder={p.placeholder} disabled className="min-h-16 w-full text-xs" />;
    case "label":
      return <Label>{p.text}</Label>;
    case "select":
      return (
        <Select value="opt">
          <SelectTrigger className="w-44 h-8 bg-background">
            <SelectValue placeholder={p.placeholder} />
          </SelectTrigger>
          <SelectContent className="bg-popover border-border">
            <SelectItem value="opt">Option Parameter</SelectItem>
          </SelectContent>
        </Select>
      );
    case "checkbox":
      return (
        <div className="flex items-center gap-2">
          <Checkbox checked={p.checked} />
          <span className="checkbox-label text-xs font-semibold">{p.label}</span>
        </div>
      );
    case "radio-group":
      return (
        <RadioGroup value={p.value}>
          <div className="flex items-center gap-2">
            <RadioGroupItem value="option-1" id="rad-1" />
            <Label htmlFor="rad-1">{p.label}</Label>
          </div>
        </RadioGroup>
      );
    case "dialog":
      return (
        <div className="p-2 border border-border rounded-lg bg-muted/10 w-fit flex flex-col gap-2">
          <p className="text-xs font-semibold">{p.title}</p>
          <p className="text-[10px] text-muted-foreground">{p.description}</p>
          <Button size="xs" className="w-fit">Test Trigger (Inactive)</Button>
        </div>
      );
    case "sheet":
      return (
        <div className="p-2 border border-border rounded-lg bg-muted/10 w-fit flex flex-col gap-2">
          <p className="text-xs font-semibold">{p.title}</p>
          <Button size="xs" className="w-fit">Trigger Side Logs</Button>
        </div>
      );
    case "dropdown-menu":
      return (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" size="sm" className="h-8">{p.label}</Button>} />
          <DropdownMenuContent className="bg-popover border-border">
            <DropdownMenuItem>Option Settings</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    case "tooltip":
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger render={<Button variant="outline" size="sm" className="h-8">{p.triggerText}</Button>} />
            <TooltipContent className="bg-foreground text-background">{p.tooltipText}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    case "tabs":
      return (
        <Tabs defaultValue="t1">
          <TabsList className="bg-muted p-0.5 rounded-lg w-fit">
            <TabsTrigger value="t1" className="text-xs rounded-md">{p.tab1}</TabsTrigger>
            <TabsTrigger value="t2" className="text-xs rounded-md">{p.tab2}</TabsTrigger>
          </TabsList>
        </Tabs>
      );
    case "accordion":
      return (
        <Accordion defaultValue={["i1"]}>
          <AccordionItem value="i1">
            <AccordionTrigger>{p.triggerText}</AccordionTrigger>
            <AccordionContent>{p.content}</AccordionContent>
          </AccordionItem>
        </Accordion>
      );
    case "avatar":
      return (
        <Avatar size="default">
          <AvatarFallback className="bg-primary/10 text-primary font-bold">{p.fallback}</AvatarFallback>
        </Avatar>
      );
      
    case "badge":
      return <Badge>{p.text}</Badge>;
    case "table":
      return (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{p.col1}</TableHead>
              <TableHead>{p.col2}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-mono text-xs">{p.val1}</TableCell>
              <TableCell className="text-xs">{p.val2}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      );
    case "skeleton":
      return (
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-3 w-3/4 rounded-md" />
            <Skeleton className="h-2 w-1/2 rounded-md" />
          </div>
        </div>
      );
    case "alert":
      return (
        <Alert>
          <AlertTitle>{p.title}</AlertTitle>
          <AlertDescription>{p.description}</AlertDescription>
        </Alert>
      );
    case "progress":
      return (
        <div className="space-y-1 w-full">
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>Staging Upload</span>
            <span>{p.value}%</span>
          </div>
          <Progress value={p.value} className="h-1.5" />
        </div>
      );
    case "popover":
      return (
        <Popover>
          <PopoverTrigger render={<Button variant="outline" size="sm" className="h-8">{p.label}</Button>} />
          <PopoverContent className="bg-popover border-border text-xs">{p.content}</PopoverContent>
        </Popover>
      );
    case "calendar":
      return <Calendar mode="single" className="rounded-lg border border-border bg-background w-fit" />;
    case "command":
      return (
        <div className="border border-border rounded-lg p-2 bg-background flex items-center gap-2 max-w-sm">
          <Input placeholder={p.placeholder} className="h-8 bg-transparent border-0 ring-0 focus-visible:ring-0" disabled />
        </div>
      );
    case "separator":
      return <Separator className="my-2" />;
      
    default:
      return null;
  }
}
