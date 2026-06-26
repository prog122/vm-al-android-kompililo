package ĉefa

import android.os.Bundle
import android.view.Gravity
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

class ĈefaAktiveco : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val textView = TextView(this).apply {
            //text = ""
            textSize = 24f
            gravity = Gravity.CENTER
        }

{kodo}

        setContentView(textView)
    }
}
