"use client";

import { useState } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  restrictToParentElement,
  restrictToVerticalAxis,
} from "@dnd-kit/modifiers";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import {
  IconPlus,
  IconDots,
  IconPencil,
  IconTrash,
  IconEye,
  IconSearch,
  IconBrandGithub,
  IconExternalLink,
  IconGripVertical,
} from "@tabler/icons-react";
import { UserProject } from "@/types";
import {
  useProjects,
  useDeleteProject,
  useReorderProjects,
} from "@/hooks/use-project";
import { EditProjectDialog } from "@/components/edit-project-dialog";
import { ProjectDetailDialog } from "@/components/project-detail-dialog";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

function SortableProjectRow({
  id,
  title,
  position,
  disabled,
  children,
}: {
  id: string;
  title: string;
  position: number;
  disabled: boolean;
  children: React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });

  return (
    <TableRow
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        isDragging &&
          "relative z-10 bg-muted shadow-lg outline-2 -outline-offset-2 outline-ring hover:bg-muted",
      )}
    >
      <TableCell>
        <div className="flex items-center gap-1">
          {/* aria-disabled, bukan disabled, supaya fokus keyboard tidak hilang saat menyimpan */}
          <Button
            ref={setActivatorNodeRef}
            variant="ghost"
            size="icon"
            className="touch-none cursor-grab text-muted-foreground active:cursor-grabbing aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
            {...attributes}
            {...listeners}
            aria-label={`Ubah urutan ${title}`}
          >
            <IconGripVertical />
          </Button>
          <span className="w-5 text-center text-sm tabular-nums text-muted-foreground">
            {position}
          </span>
        </div>
      </TableCell>
      {children}
    </TableRow>
  );
}

export default function Page() {
  const { data, isLoading } = useProjects();
  const { mutate: deleteProject, isPending: isDeleting } = useDeleteProject();
  const { mutate: reorderProjects, isPending: isReordering } =
    useReorderProjects();
  const { getContent } = useI18n();
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const [searchQuery, setSearchQuery] = useState("");

  // Dialog states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<UserProject | null>(
    null,
  );

  // Urutan sementara selama penyimpanan; null berarti ikuti data server.
  const [pendingOrder, setPendingOrder] = useState<UserProject[] | null>(null);
  const projects = pendingOrder ?? data?.items ?? [];
  const isSearching = searchQuery !== "";

  // Filter projects based on search
  const filteredProjects = projects.filter(
    (p) =>
      getContent(p.title).toLowerCase().includes(searchQuery.toLowerCase()) ||
      getContent(p.description)
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      p.technologies.some((t) =>
        t.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
  );

  const indexOf = (id: UniqueIdentifier) =>
    projects.findIndex((p) => p.id === id);
  const titleOf = (id: UniqueIdentifier) => {
    const project = projects[indexOf(id)];
    return project ? getContent(project.title) : "";
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id || isReordering) return;
    const from = indexOf(active.id);
    const to = indexOf(over.id);
    if (from < 0 || to < 0) return;

    const reordered = arrayMove(projects, from, to);
    setPendingOrder(reordered);
    reorderProjects(reordered, { onSettled: () => setPendingOrder(null) });
  };

  const handleDeleteProject = () => {
    if (selectedProject) {
      deleteProject(selectedProject, {
        onSuccess: () => {
          setIsDeleteOpen(false);
          setSelectedProject(null);
        },
      });
    }
  };

  const openEdit = (project: UserProject) => {
    setSelectedProject(project);
    setIsEditOpen(true);
  };

  const openDetail = (project: UserProject) => {
    setSelectedProject(project);
    setIsDetailOpen(true);
  };

  const openDelete = (project: UserProject) => {
    setSelectedProject(project);
    setIsDeleteOpen(true);
  };

  const months = [
    "",
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];

  const breadcrumbs = [
    {
      title: "Dashboard",
      href: "/dashboard",
    },
    {
      title: "Projects",
      href: "/dashboard/projects",
    },
  ];

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader breadcrumbs={breadcrumbs} />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 px-4 lg:px-6 md:gap-6 md:py-6">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                      Proyek
                    </h1>
                    <p className="text-muted-foreground">
                      Seret baris untuk mengatur urutan proyek di halaman publik.
                    </p>
                  </div>
                  <Button onClick={() => setIsAddOpen(true)}>
                    <IconPlus className="mr-2 h-4 w-4" />
                    Tambah Project
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
                  <div className="relative w-full max-w-sm">
                    <IconSearch className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Cari project..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                  <p role="status" className="text-sm text-muted-foreground">
                    {isReordering
                      ? "Menyimpan urutan..."
                      : isSearching
                        ? "Hapus pencarian untuk mengatur urutan"
                        : ""}
                  </p>
                </div>

                <DndContext
                  id="projects-order"
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  modifiers={[restrictToVerticalAxis, restrictToParentElement]}
                  onDragEnd={handleDragEnd}
                  accessibility={{
                    screenReaderInstructions: {
                      draggable:
                        "Tekan spasi atau enter untuk mengangkat proyek, panah atas atau bawah untuk memindahkan, spasi atau enter untuk menaruh, dan escape untuk membatalkan.",
                    },
                    announcements: {
                      onDragStart: ({ active }) =>
                        `${titleOf(active.id)} diangkat dari posisi ${indexOf(active.id) + 1}.`,
                      onDragOver: ({ active, over }) =>
                        over
                          ? `${titleOf(active.id)} di posisi ${indexOf(over.id) + 1} dari ${projects.length}.`
                          : undefined,
                      onDragEnd: ({ active, over }) =>
                        over
                          ? `${titleOf(active.id)} ditaruh di posisi ${indexOf(over.id) + 1}.`
                          : undefined,
                      onDragCancel: ({ active }) =>
                        `Pemindahan ${titleOf(active.id)} dibatalkan.`,
                    },
                  }}
                >
                  <div className="rounded-md border bg-card">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[80px]">Urutan</TableHead>
                          <TableHead className="w-[96px]">Image</TableHead>
                          <TableHead>Project Info</TableHead>
                          <TableHead className="hidden md:table-cell">Technologies</TableHead>
                          <TableHead className="hidden w-[120px] md:table-cell">Date</TableHead>
                          <TableHead className="w-[70px]"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoading ? (
                          <TableRow>
                            <TableCell colSpan={6} className="h-24 text-center">
                              Loading...
                            </TableCell>
                          </TableRow>
                        ) : filteredProjects.length > 0 ? (
                          <SortableContext
                            items={filteredProjects.map((p) => p.id)}
                            strategy={verticalListSortingStrategy}
                          >
                            {filteredProjects.map((project) => (
                              <SortableProjectRow
                                key={project.id}
                                id={project.id}
                                title={getContent(project.title)}
                                position={indexOf(project.id) + 1}
                                disabled={isSearching || isReordering}
                              >
                                <TableCell>
                                  <div className="w-20 aspect-video rounded-md overflow-hidden bg-muted">
                                    {project.image ? (
                                      <img
                                        src={project.image}
                                        alt={getContent(project.title)}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                                        No IMG
                                      </div>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell className="whitespace-normal">
                                  <div className="flex flex-col gap-1">
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold">
                                        {getContent(project.title)}
                                      </span>
                                      {project.githubUrl && (
                                        <a href={project.githubUrl} target="_blank" rel="noreferrer" title="GitHub Repo" className="text-muted-foreground hover:text-foreground">
                                          <IconBrandGithub className="h-4 w-4" />
                                        </a>
                                      )}
                                      {project.liveDemoUrl && (
                                        <a href={project.liveDemoUrl} target="_blank" rel="noreferrer" title="Live Demo" className="text-muted-foreground hover:text-foreground">
                                          <IconExternalLink className="h-4 w-4" />
                                        </a>
                                      )}
                                    </div>
                                    <span className="text-xs text-muted-foreground truncate max-w-[120px] sm:max-w-[200px]">
                                      {getContent(project.description)}
                                    </span>
                                  </div>
                                </TableCell>
                                <TableCell className="hidden md:table-cell">
                                  <div className="flex flex-wrap gap-1">
                                    {project.technologies
                                      .slice(0, 3)
                                      .map((tech, i) => (
                                        <Badge
                                          key={i}
                                          variant="outline"
                                          className="text-[10px] px-1 py-0 h-5"
                                        >
                                          {tech}
                                        </Badge>
                                      ))}
                                    {project.technologies.length > 3 && (
                                      <Badge
                                        variant="outline"
                                        className="text-[10px] px-1 py-0 h-5"
                                      >
                                        +{project.technologies.length - 3}
                                      </Badge>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell className="hidden md:table-cell">
                                  <span className="text-sm text-muted-foreground">
                                    {months[project.month]} {project.year}
                                  </span>
                                </TableCell>
                                <TableCell>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        className="h-8 w-8 p-0"
                                      >
                                        <span className="sr-only">Open menu</span>
                                        <IconDots className="h-4 w-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                      <DropdownMenuItem
                                        onClick={() => openDetail(project)}
                                      >
                                        <IconEye className="mr-2 h-4 w-4" />
                                        View Detail
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        onClick={() => openEdit(project)}
                                      >
                                        <IconPencil className="mr-2 h-4 w-4" />
                                        Edit
                                      </DropdownMenuItem>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem
                                        onClick={() => openDelete(project)}
                                        className="text-destructive focus:text-destructive"
                                      >
                                        <IconTrash className="mr-2 h-4 w-4" />
                                        Delete
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </TableCell>
                              </SortableProjectRow>
                            ))}
                          </SortableContext>
                        ) : (
                          <TableRow>
                            <TableCell colSpan={6} className="h-24 text-center">
                              Tidak ada project ditemukan.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </DndContext>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>

      {/* Dialogs */}
      <EditProjectDialog
        open={isAddOpen}
        onOpenChange={setIsAddOpen}
        mode="add"
      />

      <EditProjectDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        project={selectedProject}
        mode="edit"
      />

      <ProjectDetailDialog
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        project={selectedProject}
      />

      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. Project{" "}
              <strong>
                {selectedProject && getContent(selectedProject.title)}
              </strong>{" "}
              akan dihapus permanen dari portofolio Anda.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteProject}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Menghapus..." : "Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SidebarProvider>
  );
}
