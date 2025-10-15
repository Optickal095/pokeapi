import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PokemonService } from './services/pokemon.service';
import { Modal } from 'bootstrap';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit {
  pokemons: any[] = [];
  filteredPokemons: any[] = [];
  allPokemons: any[] = [];
  allPokemonNames: string[] = [];
  searchTerm: string = '';
  suggestions: string[] = [];

  // Paginación
  currentPage = 1;
  limit = 20;
  totalPokemons = 0;

  // Ordenamiento
  sortOrder: 'none' | 'asc' | 'desc' = 'none';

  // Modal
  selectedPokemon: any = null;
  sprites: string[] = [];

  constructor(private pokemonService: PokemonService) {}

  ngOnInit() {
    this.loadAllPokemons();
  }

  // Cargar todos los Pokémon
  loadAllPokemons() {
    this.pokemonService.getAllPokemons().subscribe({
      next: (data) => {
        this.allPokemons = data.results;
        this.totalPokemons = data.count;
        this.loadPokemons();
      },
      error: (err) => console.error('Error al obtener todos los Pokémon:', err),
    });
  }

  // Cargar los Pokémon visibles
  loadPokemons() {
    const offset = (this.currentPage - 1) * this.limit;
    const end = offset + this.limit;

    let list = [...this.allPokemons];

    // Filtro por nombre
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(term));
    }

    // Ordenamiento
    if (this.sortOrder !== 'none') {
      list.sort((a, b) => {
        const nameA = a.name.toLowerCase();
        const nameB = b.name.toLowerCase();
        return this.sortOrder === 'asc'
          ? nameA.localeCompare(nameB)
          : nameB.localeCompare(nameA);
      });
    }

    this.filteredPokemons = list.slice(offset, end);
    this.totalPokemons = list.length;
  }

  // Cambiar tipo de orden
  toggleSortOrder() {
    if (this.sortOrder === 'none') {
      this.sortOrder = 'asc';
    } else if (this.sortOrder === 'asc') {
      this.sortOrder = 'desc';
    } else {
      this.sortOrder = 'none';
    }
    this.currentPage = 1;
    this.loadPokemons();
  }

  // Filtrar Pokémon
  filterPokemons() {
    const term = this.searchTerm.toLowerCase().trim();

    if (term.length === 0) {
      this.suggestions = [];
      this.currentPage = 1;
      this.loadPokemons();
      return;
    }

    // Autocompletado
    this.suggestions = this.allPokemonNames
      .filter((name) => name.toLowerCase().includes(term))
      .slice(0, 10);

    this.currentPage = 1;
    this.loadPokemons();
  }

  selectSuggestion(name: string) {
    this.searchTerm = name;
    this.suggestions = [];
    this.currentPage = 1;
    this.loadPokemons();
  }

  // Página Siguiente
  nextPage() {
    if (this.currentPage * this.limit < this.totalPokemons) {
      this.currentPage++;
      this.loadPokemons();
    }
  }

  // Página anterior
  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadPokemons();
    }
  }

  // Mostrar botones páginas
  get visiblePages(): number[] {
    const totalPages = Math.ceil(this.totalPokemons / this.limit);
    const maxButtons = 10;
    let start = Math.max(this.currentPage - Math.floor(maxButtons / 2), 1);
    let end = start + maxButtons - 1;

    if (end > totalPages) {
      end = totalPages;
      start = Math.max(end - maxButtons + 1, 1);
    }

    const pages: number[] = [];
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  // Ir a página
  goToPage(page: number) {
    this.currentPage = page;
    this.loadPokemons();
    this.searchTerm = '';
    this.suggestions = [];
  }

  // Detalles de Pokémon
  showPokemonDetails(name: string) {
    this.pokemonService.getPokemonDetails(name).subscribe({
      next: (data) => {
        this.selectedPokemon = {
          name: data.name,
          weight: data.weight,
          height: data.height,
          types: data.types.map((t: any) => t.type.name),
        };

        const otherSprites = data.sprites?.other || {};
        const home = otherSprites.home || {};
        const official = otherSprites['official-artwork'] || {};

        this.sprites = [
          home.front_default,
          home.front_shiny,
          official.front_default,
          official.front_shiny,
        ].filter((url): url is string => !!url && url.endsWith('.png'));

        const modalEl = document.getElementById('pokemonModal');
        if (modalEl) {
          const modal = new Modal(modalEl);
          modal.show();
        }
      },
      error: (err) =>
        console.error('Error al obtener detalles del Pokémon:', err),
    });
  }

  // Colores para los tipos
  getTypeColor(type: string): string {
    const colors: { [key: string]: string } = {
      normal: 'bg-secondary',
      fire: 'bg-danger',
      water: 'bg-primary',
      electric: 'bg-warning text-dark',
      grass: 'bg-success',
      ice: 'bg-info text-dark',
      fighting: 'bg-danger',
      poison: 'bg-purple text-white',
      ground: 'bg-brown text-white',
      flying: 'bg-gradient-blue',
      psychic: 'bg-pink text-dark',
      bug: 'bg-lime text-dark',
      rock: 'bg-dark text-light',
      ghost: 'bg-indigo text-white',
      dragon: 'bg-gradient-purple',
      dark: 'bg-dark text-white',
      steel: 'bg-secondary text-white',
      fairy: 'bg-pink text-dark',
    };

    return colors[type.toLowerCase()] || 'bg-secondary text-white';
  }
}
