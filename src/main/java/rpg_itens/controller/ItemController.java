package rpg_itens.controller;

import rpg_itens.model.Item;
import rpg_itens.model.Categoria;
import rpg_itens.repository.ItemRepository;
import rpg_itens.repository.CategoriaRepository;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/itens")
public class ItemController {

    private final ItemRepository itemRepository;
    private final CategoriaRepository categoriaRepository;

    public ItemController(
            ItemRepository itemRepository,
            CategoriaRepository categoriaRepository) {
        this.itemRepository = itemRepository;
        this.categoriaRepository = categoriaRepository;
    }

    @GetMapping
    public List<Item> listar() {
        return itemRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Item> buscar(@PathVariable Long id) {
        return itemRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> cadastrar(@Valid @RequestBody Item item) {

        Long categoriaId = item.getCategoria().getId();

        Categoria categoria = categoriaRepository.findById(categoriaId)
                .orElse(null);

        if (categoria == null) {
            return ResponseEntity.badRequest()
                    .body("Categoria não encontrada.");
        }

        item.setCategoria(categoria);

        Item salvo = itemRepository.save(item);

        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody Item item) {

        return itemRepository.findById(id)
                .map(existente -> {

                    if (item.getCategoria() == null
                            || item.getCategoria().getId() == null) {
                        return ResponseEntity.badRequest()
                                .body("Informe uma categoria válida.");
                    }

                    Categoria categoria = categoriaRepository
                            .findById(item.getCategoria().getId())
                            .orElse(null);

                    if (categoria == null) {
                        return ResponseEntity.badRequest()
                                .body("Categoria não encontrada.");
                    }

                    existente.setNome(item.getNome());
                    existente.setRaridade(item.getRaridade());
                    existente.setPreco(item.getPreco());
                    existente.setNivelMinimo(item.getNivelMinimo());
                    existente.setCategoria(categoria);

                    return ResponseEntity.ok(itemRepository.save(existente));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        if (!itemRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        itemRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}