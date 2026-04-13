import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Rental, RentalRequest } from '../models/rental.model';

@Injectable({ providedIn: 'root' })
export class RentalService {
  private readonly API_URL = '/api/rentals';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Rental[]> {
    return this.http.get<Rental[]>(this.API_URL);
  }

  getById(id: number): Observable<Rental> {
    return this.http.get<Rental>(`${this.API_URL}/${id}`);
  }

  create(rental: Omit<RentalRequest, 'id'>): Observable<Rental> {
    return this.http.post<Rental>(this.API_URL, rental);
  }

  update(id: number, rental: Partial<Rental>): Observable<Rental> {
    return this.http.put<Rental>(`${this.API_URL}/${id}`, rental);
  }

  cancelRental(id: number): Observable<Rental> {
    return this.http.patch<Rental>(`${this.API_URL}/${id}/cancel`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }
}
