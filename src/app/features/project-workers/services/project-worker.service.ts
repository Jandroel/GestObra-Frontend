import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse, PageResponse } from '../../../core/auth/models/auth.models';
import { toHttpParams } from '../../../shared/utils/http-params.util';
import {
  ProjectWorker,
  ProjectWorkerFinishRequest,
  ProjectWorkerRequest,
  ProjectWorkerUpdateRequest
} from '../models/project-worker.models';

@Injectable({ providedIn: 'root' })
export class ProjectWorkerService {
  constructor(private readonly http: HttpClient) {}

  findByProject(projectId: string): Observable<ApiResponse<PageResponse<ProjectWorker>>> {
    return this.http.get<ApiResponse<PageResponse<ProjectWorker>>>(`${environment.apiBaseUrl}/projects/${projectId}/workers`, {
      params: toHttpParams({ page: 0, size: 50, sort: 'createdAt,desc' })
    });
  }

  assign(projectId: string, request: ProjectWorkerRequest): Observable<ApiResponse<ProjectWorker>> {
    return this.http.post<ApiResponse<ProjectWorker>>(`${environment.apiBaseUrl}/projects/${projectId}/workers`, request);
  }

  update(projectId: string, assignmentId: string, request: ProjectWorkerUpdateRequest): Observable<ApiResponse<ProjectWorker>> {
    return this.http.put<ApiResponse<ProjectWorker>>(`${environment.apiBaseUrl}/projects/${projectId}/workers/${assignmentId}`, request);
  }

  finish(projectId: string, assignmentId: string, request: ProjectWorkerFinishRequest): Observable<ApiResponse<ProjectWorker>> {
    return this.http.patch<ApiResponse<ProjectWorker>>(
      `${environment.apiBaseUrl}/projects/${projectId}/workers/${assignmentId}/finish`,
      request
    );
  }

  cancel(projectId: string, assignmentId: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${environment.apiBaseUrl}/projects/${projectId}/workers/${assignmentId}`);
  }
}
