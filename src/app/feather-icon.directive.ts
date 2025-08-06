import { Directive, ElementRef, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';

@Directive({
    selector: '[appFeatherIcon]',
    standalone: true
})
export class FeatherIconDirective implements OnInit, OnChanges {
    @Input() icon: string = '';

    constructor(private el: ElementRef) { }

    ngOnInit() {
        this.renderIcon();
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['icon'] && !changes['icon'].firstChange) {
            this.renderIcon();
        }
    }

    private renderIcon() {
        if (this.icon) {
            this.el.nativeElement.setAttribute('data-feather', this.icon);
            try {
                (window as any).feather.replace();
            } catch (error) {
                console.warn('Feather Icons failed to replace:', error);
            }
        }
    }
}