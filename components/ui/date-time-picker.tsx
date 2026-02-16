"use client"

import * as React from "react"
import { CalendarIcon, Clock } from "lucide-react"
import { format } from "date-fns"
import { uk } from "date-fns/locale"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"

interface DateTimePickerProps {
    date?: Date
    setDate: (date: Date | undefined) => void
}

export function DateTimePicker({ date, setDate }: DateTimePickerProps) {
    const [isOpen, setIsOpen] = React.useState(false)

    // Initialize with current date if undefined, or the passed date
    const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(
        date
    )

    React.useEffect(() => {
        setSelectedDate(date)
    }, [date])

    const hours = Array.from({ length: 24 }, (_, i) => i)
    const minutes = Array.from({ length: 12 }, (_, i) => i * 5)

    const handleDateSelect = (newDate: Date | undefined) => {
        if (!newDate) {
            setSelectedDate(undefined)
            setDate(undefined)
            return
        }

        // Preserve time from current selection or default to current time/00:00
        const currentDate = selectedDate || new Date()
        newDate.setHours(currentDate.getHours())
        newDate.setMinutes(currentDate.getMinutes())
        newDate.setSeconds(0)
        newDate.setMilliseconds(0)

        setSelectedDate(newDate)
        setDate(newDate)
    }

    const handleTimeChange = (type: "hour" | "minute", value: number) => {
        const newDate = selectedDate ? new Date(selectedDate) : new Date()

        if (type === "hour") {
            newDate.setHours(value)
        } else {
            newDate.setMinutes(value)
        }

        newDate.setSeconds(0)
        newDate.setMilliseconds(0)

        setSelectedDate(newDate)
        setDate(newDate)
    }

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className={cn(
                        "w-full justify-start text-left font-normal",
                        !date && "text-muted-foreground"
                    )}
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? (
                        format(date, "d MMMM yyyy, HH:mm", { locale: uk })
                    ) : (
                        <span>Оберіть дату та час</span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
                <div className="flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x">
                    <div className="p-0">
                        <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={handleDateSelect}
                            locale={uk}
                            initialFocus
                            fixedWeeks
                        />
                    </div>
                    <div className="flex flex-col sm:w-[160px]">
                        <div className="flex items-center justify-center py-3 text-sm font-medium border-b">
                            <Clock className="mr-2 h-4 w-4" />
                            Час
                        </div>
                        <div className="flex h-[180px] sm:h-[280px]">
                            <ScrollArea className="flex-1 border-r">
                                <div className="flex flex-col p-2 space-y-1">
                                    {hours.map((hour) => (
                                        <Button
                                            key={hour}
                                            variant={
                                                selectedDate && selectedDate.getHours() === hour
                                                    ? "default"
                                                    : "ghost"
                                            }
                                            size="sm"
                                            className="justify-center font-normal"
                                            onClick={() => handleTimeChange("hour", hour)}
                                        >
                                            {hour.toString().padStart(2, "0")}
                                        </Button>
                                    ))}
                                </div>
                                <ScrollBar orientation="vertical" />
                            </ScrollArea>
                            <ScrollArea className="flex-1">
                                <div className="flex flex-col p-2 space-y-1">
                                    {minutes.map((minute) => (
                                        <Button
                                            key={minute}
                                            variant={
                                                selectedDate && selectedDate.getMinutes() === minute
                                                    ? "default"
                                                    : "ghost"
                                            }
                                            size="sm"
                                            className="justify-center font-normal"
                                            onClick={() => handleTimeChange("minute", minute)}
                                        >
                                            {minute.toString().padStart(2, "0")}
                                        </Button>
                                    ))}
                                </div>
                                <ScrollBar orientation="vertical" />
                            </ScrollArea>
                        </div>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    )
}