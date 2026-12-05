package com.melashvili.bank_backend.services;

import com.melashvili.bank_backend.exception.ApiException;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;

/**
 * Validates an uploaded profile picture and re-encodes it as a small PNG, so we
 * never store or serve arbitrary bytes.
 */
final class ProfilePictures {

    static final int MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
    static final int MAX_DIMENSION = 256;

    private ProfilePictures() {
    }

    static byte[] normalize(byte[] upload) {
        if (upload.length > MAX_UPLOAD_BYTES) {
            throw ApiException.badRequest("Profile picture must be smaller than 5 MB.");
        }

        BufferedImage source;
        try {
            source = ImageIO.read(new ByteArrayInputStream(upload));
        } catch (IOException e) {
            source = null;
        }
        if (source == null) {
            throw ApiException.badRequest("Profile picture must be a PNG, JPEG, GIF or BMP image.");
        }

        double scale = Math.min(1.0, (double) MAX_DIMENSION / Math.max(source.getWidth(), source.getHeight()));
        int width = Math.max(1, (int) Math.round(source.getWidth() * scale));
        int height = Math.max(1, (int) Math.round(source.getHeight() * scale));

        BufferedImage resized = new BufferedImage(width, height, BufferedImage.TYPE_INT_ARGB);
        Graphics2D graphics = resized.createGraphics();
        try {
            graphics.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
            graphics.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
            graphics.drawImage(source, 0, 0, width, height, null);
        } finally {
            graphics.dispose();
        }

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            ImageIO.write(resized, "png", out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new IllegalStateException("Could not encode profile picture", e);
        }
    }
}
