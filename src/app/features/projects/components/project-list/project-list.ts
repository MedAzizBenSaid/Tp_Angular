import { Component, computed, signal  } from '@angular/core';
import { Project } from '../../models/project.model';
import { PROJECTS } from '../../data/projects.data';
import { ProjectCard } from '../project-card/project-card';
import { ProjectService } from '../../../../core/services/project';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [ProjectCard, FormsModule],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css'
})
export class ProjectList {

  projects = signal<Project[]>([]);
  selectedProject?: Project;
  
  constructor(private projectService: ProjectService) {
    this.projectService.getProjects().subscribe(projects => {
      this.projects.set(projects);
    });
  }
  searchTerm = signal('');


  onProjectSelected(project: Project): void {
    this.selectedProject = project;
  }
  
  filteredProjects = computed(() =>
  this.projects().filter(project =>
    project.name.toLowerCase().includes(this.searchTerm().toLowerCase())
  )
);

  resetProjects(): void {
  this.projects.set(PROJECTS);
  } 
  addProject(project: Project): void {
  this.projects.update(projects => [...projects, project]);
}
}