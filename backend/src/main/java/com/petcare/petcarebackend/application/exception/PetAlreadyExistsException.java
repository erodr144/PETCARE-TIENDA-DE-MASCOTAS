package com.petcare.petcarebackend.application.exception;

public class PetAlreadyExistsException extends RuntimeException {
    public PetAlreadyExistsException(String name) {
        super("Ya existe una mascota con el nombre '" + name + "' para este propietario.");
    }
}
