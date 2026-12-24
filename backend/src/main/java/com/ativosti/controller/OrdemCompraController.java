package com.ativosti.controller;

import com.ativosti.dto.OrdemCompraRequestDTO;
import com.ativosti.dto.OrdemCompraResponseDTO;
import com.ativosti.service.OrdemCompraService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/ordens-compra")
@CrossOrigin(origins = "http://localhost:4200")
public class OrdemCompraController {

    @Autowired
    private OrdemCompraService ordemCompraService;

    @Value("${app.upload.dir:/app/uploads/ordens-compra}")
    private String uploadDir;

    @GetMapping
    public List<OrdemCompraResponseDTO> listar() {
        return ordemCompraService.listarTodos();
    }

    @GetMapping("/{id}")
    public OrdemCompraResponseDTO buscarPorId(@PathVariable Long id) {
        return ordemCompraService.buscarPorId(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrdemCompraResponseDTO criar(@Valid @RequestBody OrdemCompraRequestDTO dto) {
        return ordemCompraService.criar(dto);
    }

    @PutMapping("/{id}")
    public OrdemCompraResponseDTO atualizar(@PathVariable Long id, @Valid @RequestBody OrdemCompraRequestDTO dto) {
        return ordemCompraService.atualizar(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletar(@PathVariable Long id) {
        ordemCompraService.deletar(id);
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> uploadArquivo(@RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Arquivo vazio ou não enviado.");
        }

        try {
            Path dirPath = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(dirPath);

            String originalName = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "arquivo");
            String baseName = Paths.get(originalName).getFileName().toString()
                    .replaceAll("[^a-zA-Z0-9._-]", "_");
            String savedName = UUID.randomUUID().toString().substring(0, 8) + "_" + baseName;

            Path targetPath = dirPath.resolve(savedName).normalize();
            if (!targetPath.startsWith(dirPath)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nome de arquivo inválido.");
            }

            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
            return Map.of("arquivoPath", savedName);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Erro ao salvar arquivo.");
        }
    }

    @GetMapping("/arquivos/{filename:.+}")
    public ResponseEntity<Resource> baixarArquivo(@PathVariable String filename) {
        try {
            Path dirPath = Paths.get(uploadDir).toAbsolutePath().normalize();
            Path filePath = dirPath.resolve(filename).normalize();

            if (!filePath.startsWith(dirPath) || !Files.exists(filePath)) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Arquivo não encontrado.");
            }

            Resource resource = new UrlResource(filePath.toUri());
            String contentType = Files.probeContentType(filePath);
            if (contentType == null) {
                contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
            }

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                    .body(resource);
        } catch (MalformedURLException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Caminho de arquivo inválido.");
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Erro ao ler arquivo.");
        }
    }
}