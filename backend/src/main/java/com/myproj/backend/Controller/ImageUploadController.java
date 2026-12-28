
package com.myproj.backend.Controller;

import com.myproj.backend.DTO.ImageRequest;
import com.myproj.backend.Model.Photo;
import com.myproj.backend.Repo.PhotoRepository;
import com.myproj.backend.Service.PhotoService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Base64;
import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class ImageUploadController {

    @Autowired
    private PhotoService photoService;

    @Autowired
    private PhotoRepository repo;

    // Upload image and save in PostgreSQL

    @PostMapping("/upload")
    public ResponseEntity<String> uploadImage(
            @RequestBody ImageRequest request) {

        System.out.println("UPLOAD API CALLED");

        try {
            String base64Image = request.getImage();

            if (base64Image == null || base64Image.isBlank()) {
                return ResponseEntity.badRequest()
                        .body("Image is empty");
            }

            if (base64Image.contains(",")) {
                base64Image = base64Image.split(",", 2)[1];
            }

            byte[] imageBytes =
                    Base64.getDecoder().decode(base64Image);

            // Prevent empty image from being saved
            if (imageBytes.length == 0) {
                return ResponseEntity.badRequest()
                        .body("Image data is empty");
            }

            System.out.println("Received image size: "
                    + imageBytes.length);

            Photo photo = photoService.save(imageBytes);

            System.out.println("Saved photo ID: " + photo.getId());
            System.out.println("Saved image size: "
                    + photo.getImage().length);

            return ResponseEntity.ok(
                    "Image saved successfully. ID: " + photo.getId()
            );

        } catch (Exception e) {
            e.printStackTrace();

            return ResponseEntity.badRequest()
                    .body("Error: " + e.getMessage());
        }
    }


    // Get all photos
    @GetMapping("/photos/all")
    public ResponseEntity<List<byte[]>> getAllPhotos() {

        List<byte[]> images = repo.findAll()
                .stream()
                .map(Photo::getImage)
                .toList();

        return ResponseEntity.ok(images);
    }

    // View individual photo in browser
    @GetMapping("/photos/{id}")
    public ResponseEntity<byte[]> getPhoto(@PathVariable Long id) {

        return repo.findById(id)
                .map(photo -> ResponseEntity.ok()
                        .contentType(MediaType.IMAGE_PNG)
                        .header(
                                HttpHeaders.CONTENT_DISPOSITION,
                                "inline; filename=\"photo-" + id + ".png\""
                        )
                        .body(photo.getImage()))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
