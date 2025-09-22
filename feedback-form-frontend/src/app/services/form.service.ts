import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Topic, FormRequest, FormResponse } from '../models/form.model';

@Injectable({
  providedIn: 'root'
})
export class FormService {
  private readonly apiUrl = 'http://localhost:5157/api/form';

  constructor(private http: HttpClient) {}

  getTopics(): Observable<Topic[]> {
    return this.http.get<Topic[]>(`${this.apiUrl}/topics`);
  }

  submitForm(formData: FormRequest): Observable<FormResponse> {
    return this.http.post<FormResponse>(this.apiUrl, formData);
  }
}