package AttendX.Backend.controllers;

import AttendX.Backend.models.MasterSlot;
import AttendX.Backend.repositories.MasterSlotRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/slots")
@CrossOrigin(origins = "*")
public class SlotController {

    @Autowired
    private MasterSlotRepository masterSlotRepository;

    @GetMapping("/{slotLetter}")
    public List<MasterSlot> getSlotRules(@PathVariable String slotLetter) {
        return masterSlotRepository.findBySlotLetter(slotLetter);
    }
}